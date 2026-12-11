/* eslint-disable no-restricted-syntax -- page-wide listeners come off when their view or dialog closes; the rest go with their elements */
// The Chat workspace, mounted while Chat is open (graphsociety.inline.ts).
// - The side panel gets Rooms and the room's inquiries (into .gsn-comms-side).
// - The stage gets the room: the
//   message feed and composer, and an aside with participants, linked notes and the
//   protocol panel, which connects to an Apron server.
// State lives in gsn-comms-store.ts (a live Apron connection); this module
// only renders it and turns clicks into store actions.
// Messages link notes as [[slug]], [[slug|alias]] or a URL on this site; each linked note
// gets a card under the paragraph that names it, resolved through the content index.

import {
  comms,
  embedsOf,
  isMuted,
  mutedUntil,
  savedConfig,
  setMute,
  type MemberEvent,
  type Message,
  type Room,
  type User,
} from "./gsn-comms-store";
import {
  editHtml,
  codeFileName,
  line as mdLine,
  setEmojiRenderer,
  setEditUrlRenderer,
  setMentionResolver,
  MENTION,
  messageParagraphs,
  viewBlocks,
  type LinkRenderer,
} from "./gsn-comms-markdown";
import { avatarHtml, closeSettings, openSettings, presence } from "./gsn-comms-settings";
import { openSignIn } from "./gsn-comms-signin";
import { mountLatch } from "./hairline";
import { mountServer } from "./gsn-comms-server";
import { LinkPreviews, previewLinks } from "./gsn-comms-previews";
import { highlightChatCode } from "./gsn-comms-highlight";
import { faceIcon, morphFace } from "./gsn-comms-face";
import {
  emojiQueryAt,
  frequentReactions,
  rankEmojiSuggestions,
  recordReaction,
  rememberEmojiTab,
  showEmojiShortcodes,
  useEmojiCategoryRail,
  type EmojiSuggestion,
} from "./gsn-comms-emoji";
import { wireInquiryDrag } from "./gsn-comms-inquiry-drag";
import {
  agoWords,
  bareUrl,
  commentTree,
  COMMENT_SORTS,
  FORUM_SORTS,
  linkSite,
  linkUrl,
  UPVOTE,
  voteIn,
  type CommentSort,
  type ForumSort,
} from "./gsn-comms-forum";
import { rangeBetween, spanOf, threadTitle, TITLE_MAX, transcript } from "./gsn-comms-select";
import {
  copyTerminal,
  disposeTerminals,
  expandTerminal,
  mountTerminals,
  terminalStatus,
} from "./gsn-comms-terminal";

type Entry = { slug: string; title: string; content: string };
// "item": one inquiry read as Hacker News shows a story, its comments threaded under it.
type RoomView = "chat" | "forum" | "item";
const ROOM_VIEWS = ["chat", "forum"] as const;
declare const fetchData: Promise<Record<string, Entry>>;

export interface CommsOptions {
  panel: HTMLElement; // #gsn-comms
  side: HTMLElement; // .gsn-comms-side
  me?: HTMLElement | null; // .gsn-comms-me, the account card at the foot of the side panel
  server?: HTMLElement | null; // .gsn-comms-server, the server switcher under the side panel's header
  href: (slug: string) => string;
  // Closes the side panel where it is a drawer over the room (narrow screens).
  closeDrawer?: () => void;
}

// A file waiting in the composer: pasted, dropped, or picked with the paperclip.
interface Attachment {
  key: string;
  file: File;
  name: string;
  preview?: string; // object URL, for images
}

// Messages picked in the timeline in view (Shift+click), while their bar is in the composer's
// place.
interface Selection {
  ids: Set<string>;
  last: string; // the last one picked: a Shift+click fills from it
  menu: boolean; // "Move to thread" is open
  moving: number; // how many are on their way to another room
  copied: boolean; // for a moment's "Copied"
  error: string;
}

const MAX_ATTACHMENTS = 10;
const MAX_UPLOAD = 20 << 20; // Apron's default bound for one message's uploads

const fileSize = (n: number) =>
  n < 1024
    ? `${n} B`
    : n < 1 << 20
      ? `${Math.round(n / 1024)} KB`
      : `${(n / (1 << 20)).toFixed(1)} MB`;

const MAX_SIDEBAR_INQUIRIES = 3;

// A touch screen without a fine pointer: its keyboard's Enter makes new lines.
const coarse = () => window.matchMedia("(pointer: coarse) and (not (any-pointer: fine))").matches;
const GROUP_GAP = 5 * 60_000; // one person's messages closer than this share a header
const EVENT_NAMES = 4; // names on a join/leave line before "and N others"
const VISIBLE_PEOPLE = 8;

// Same stroke style as the rail icons (frames/GraphSocietyFrame.tsx).
// The thread mark: filled, not stroked like the other icons, so it carries its own fill (the
// stylesheets draw icons as unfilled strokes).
const THREAD_ICON =
  '<path style="fill:currentColor;stroke:none" d="M12 2.81a1 1 0 0 1 0-1.41l.36-.36a1 1 0 0 1 1.41 0l9.2 9.2a1 1 0 0 1 0 1.4l-.7.7a1 1 0 0 1-1.3.13l-9.54-6.72a1 1 0 0 1-.08-1.58l1-1L12 2.8ZM12 21.2a1 1 0 0 1 0 1.41l-.35.35a1 1 0 0 1-1.41 0l-9.2-9.19a1 1 0 0 1 0-1.41l.7-.7a1 1 0 0 1 1.3-.12l9.54 6.72a1 1 0 0 1 .07 1.58l-1 1 .35.36ZM15.66 16.8a1 1 0 0 1-1.38.28l-8.49-5.66A1 1 0 1 1 6.9 9.76l8.49 5.65a1 1 0 0 1 .27 1.39ZM17.1 14.25a1 1 0 1 0 1.11-1.66L9.73 6.93a1 1 0 0 0-1.11 1.66l8.49 5.66Z"/>';

const PATHS = {
  doc: '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h4"/>',
  out: '<path d="M10 5H5v14h14v-5"/><path d="M13 4h7v7M20 4l-9 9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  people:
    '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3.3 2.8-5.2 5.5-5.2s4.9 1.9 5.5 5.2"/><path d="M15.5 5.8a3 3 0 0 1 0 5.4M17.5 14.2c1.6.7 2.7 2.4 3 4.8"/>',
  send: '<path d="M11.5 12H5.42M5.25 12.8l-1 3c-.55 1.64-.83 2.47-.63 2.97.17.44.54.77 1 .9.52.15 1.31-.21 2.89-.92l10.13-4.56c1.55-.7 2.32-1.04 2.56-1.52.2-.42.2-.91 0-1.33-.24-.48-1.01-.83-2.56-1.52L7.48 5.24c-1.57-.7-2.36-1.06-2.88-.92-.46.13-.82.46-1 .9-.2.5.08 1.33.62 2.97l1.03 3.09c.09.28.14.42.16.57.02.13.02.26 0 .39-.02.14-.07.28-.16.56Z"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  addReaction:
    '<path d="M20.985 12.528a9 9 0 1 0 -8.45 8.456"/><path d="M16 19h6"/><path d="M19 16v6"/><path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M9.5 15c.658 .64 1.56 1 2.5 1s1.842 -.36 2.5 -1"/>',
  reply: '<path d="M10 8L5 12l5 4"/><path d="M5 12h9a5 5 0 0 1 5 5v1"/>',
  thread: THREAD_ICON,
  replyTo: '<path d="M9 14l-4 -4l4 -4"/><path d="M5 10h11a4 4 0 1 1 0 8h-1"/>',
  copyText:
    '<path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/>',
  copyLink:
    '<path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>',
  selectMessages:
    '<path d="M9 12l2 2l4 -4"/><path d="M12 3c7.2 0 9 1.8 9 9c0 7.2 -1.8 9 -9 9c-7.2 0 -9 -1.8 -9 -9c0 -7.2 1.8 -9 9 -9"/>',
  threadFrom: THREAD_ICON,
  // Filled, like the thread mark, so it carries its own fill.
  editMessage:
    '<path style="fill:currentColor;stroke:none" d="M8 7a1 1 0 0 1 -1 1h-1a1 1 0 0 0 -1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1 -1v-1a1 1 0 0 1 2 0v1a3 3 0 0 1 -3 3h-9a3 3 0 0 1 -3 -3v-9a3 3 0 0 1 3 -3h1a1 1 0 0 1 1 1"/><path style="fill:currentColor;stroke:none" d="M14.596 5.011l4.392 4.392l-6.28 6.303a1 1 0 0 1 -.708 .294h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 .294 -.708zm6.496 -2.103a3.097 3.097 0 0 1 .165 4.203l-.164 .18l-.693 .694l-4.387 -4.387l.695 -.69a3.1 3.1 0 0 1 4.384 0"/>',
  trash:
    '<path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12"/><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"/>',
  pin: '<path d="M15 4.5l-4 4l-4 1.5l-1.5 1.5l7 7l1.5 -1.5l1.5 -4l4 -4"/><path d="M9 15l-4.5 4.5"/><path d="M14.5 4l5.5 5.5"/>',
  hash: '<path d="M9.5 4l-2 16M16.5 4l-2 16M4.5 9h16M3.5 15h16"/>',
  lines: '<path d="M5 7h14M5 12h14M5 17h9"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  keys: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  bellOff:
    '<path d="M6.5 16.5h11l-1.5-2V10a4 4 0 0 0-6.6-3"/><path d="M8 10v4.5l-1.5 2M10.5 19.5a1.7 1.7 0 0 0 3 0M4 4l16 16"/>',
  bell: '<path d="M6.5 16.5h11l-1.5-2V10a4 4 0 0 0-8 0v4.5z"/><path d="M10.5 19.5a1.7 1.7 0 0 0 3 0"/>',
  leave: '<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  next: '<path d="M9 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  more: '<circle cx="6" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="18" cy="12" r="1" fill="currentColor"/>',
  clip: '<path d="M16.5 7.5l-7 7a2.1 2.1 0 0 0 3 3l7.5-7.5a4 4 0 0 0-5.7-5.7l-7.5 7.5a6 6 0 0 0 8.5 8.5l6-6"/>',
  smile:
    '<circle cx="12" cy="12" r="8"/><path d="M8.8 14.2a4 4 0 0 0 6.4 0"/><circle cx="9.3" cy="10" r=".6" fill="currentColor"/><circle cx="14.7" cy="10" r=".6" fill="currentColor"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  // Tabler terminal: a terminal replied to, in the reply's quote.
  terminal: '<path d="M5 7l5 5l-5 5"/><path d="M12 19h7"/>',
  eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.75"/>',
  // Tabler at: a profile's Mention.
  at: '<circle cx="12" cy="12" r="4"/><path d="M16 12v1.5a2.5 2.5 0 0 0 5 0v-1.5a9 9 0 1 0 -5.5 8.28"/>',
  // The room's views (Tabler messages, archive).
  messages:
    '<path d="M21 14l-3 -3h-7a1 1 0 0 1 -1 -1v-6a1 1 0 0 1 1 -1h9a1 1 0 0 1 1 1v10"/><path d="M14 15v2a1 1 0 0 1 -1 1h-7l-3 3v-10a1 1 0 0 1 1 -1h2"/>',
  archive:
    '<path d="M3 6a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-10"/><path d="M10 12l4 0"/>',
};
type IconName = keyof typeof PATHS;

// A PDF's own mark, in colour (not one of the outline icons above).
const PDF_ICON = `<svg class="gsn-cm-pdf" viewBox="0 0 512 512" aria-hidden="true"><polygon fill="#B12A27" points="475.435,117.825 475.435,512 47.791,512 47.791,0.002 357.613,0.002 412.491,54.881"/><rect x="36.565" y="34.295" fill="#F2F2F2" width="205.097" height="91.768"/><g fill="#B12A27"><path d="M110.132,64.379c-0.905-2.186-2.111-4.146-3.769-5.804c-1.658-1.658-3.694-3.015-6.031-3.92c-2.412-0.98-5.126-1.432-8.141-1.432H69.651v58.195h11.383V89.481h11.157c3.015,0,5.729-0.452,8.141-1.432c2.337-0.905,4.372-2.261,6.031-3.92c1.659-1.658,2.865-3.543,3.769-5.804c0.829-2.186,1.282-4.523,1.282-6.935C111.413,68.902,110.961,66.565,110.132,64.379z M97.844,77.118c-1.508,1.432-3.618,2.186-6.181,2.186H81.034V63.323h10.629c2.563,0,4.674,0.754,6.181,2.261c1.432,1.432,2.186,3.392,2.186,5.804C100.031,73.726,99.277,75.686,97.844,77.118z"/><path d="M164.558,75.761c-0.075-2.035-0.151-3.844-0.377-5.503c-0.226-1.659-0.603-3.166-1.131-4.598c-0.528-1.357-1.206-2.714-2.111-3.92c-2.035-2.94-4.523-5.126-7.312-6.483c-2.865-1.357-6.257-2.035-10.252-2.035h-20.956v58.195h20.956c3.995,0,7.387-0.678,10.252-2.035c2.789-1.357,5.277-3.543,7.312-6.483c0.905-1.206,1.583-2.563,2.111-3.92c0.528-1.432,0.905-2.94,1.131-4.598c0.226-1.658,0.301-3.468,0.377-5.503c0.075-1.96,0.075-4.146,0.075-6.558C164.633,79.908,164.633,77.721,164.558,75.761z M153.175,88.2c0,1.734-0.151,3.091-0.302,4.297c-0.151,1.131-0.377,2.186-0.678,2.94c-0.301,0.829-0.754,1.583-1.281,2.261c-1.885,2.412-4.749,3.543-8.518,3.543h-8.669V63.323h8.669c3.769,0,6.634,1.206,8.518,3.618c0.528,0.678,0.98,1.357,1.281,2.186s0.528,1.809,0.678,3.015c0.151,1.131,0.302,2.563,0.302,4.221c0.075,1.659,0.075,3.694,0.075,5.955C153.251,84.581,153.251,86.541,153.175,88.2z"/><path d="M213.18,63.323V53.222h-38.37v58.195h11.383V87.823h22.992V77.646h-22.992V63.323H213.18z"/></g><polygon fill="#040000" opacity="0.08" points="475.435,117.825 475.435,512 47.791,512 47.791,419.581 247.705,219.667 259.54,207.832 266.098,201.273 277.029,190.343 289.995,177.377 412.491,54.881"/><polygon fill="#771B1B" points="475.435,117.836 357.599,117.836 357.599,0"/><path fill="#F2F2F2" d="M414.376,370.658c-2.488-4.372-5.88-8.518-10.101-12.287c-3.467-3.166-7.538-6.106-12.137-8.82c-18.544-10.93-45.003-16.207-80.961-16.207h-3.618c-1.96-1.809-3.995-3.618-6.106-5.503c-13.644-12.287-24.499-25.63-32.942-40.48c16.584-36.561,24.499-69.126,23.519-96.867c-0.151-4.674-0.829-9.046-2.035-13.117c-1.809-6.558-4.824-12.363-9.046-17.112c-0.075-0.075-0.075-0.075-0.151-0.151c-6.709-7.538-16.056-11.835-25.555-11.835c-9.574,0-18.393,4.146-24.801,11.76c-6.332,7.538-9.724,17.866-9.875,30.002c-0.226,18.544,1.281,36.108,4.448,52.315c0.301,1.282,0.528,2.563,0.829,3.844c3.166,14.7,7.84,28.645,13.87,41.611c-7.086,14.398-14.247,26.836-19.223,35.279c-3.769,6.408-7.915,13.117-12.212,19.826c-19.373,3.468-35.807,7.689-50.129,12.966c-19.373,7.011-34.902,16.056-46.059,26.836c-7.237,6.935-12.137,14.323-14.549,22.012c-2.563,7.915-2.412,15.83,0.452,22.916c2.638,6.558,7.387,12.061,13.72,15.83c1.508,0.905,3.091,1.658,4.749,2.337c4.825,1.96,10.101,3.015,15.604,3.015c12.74,0,25.856-5.503,36.937-15.378c20.655-18.469,41.988-48.169,54.577-66.94c10.327-1.583,21.559-2.94,34.224-4.297c14.926-1.508,28.118-2.412,40.104-2.865c3.694,3.317,7.237,6.483,10.629,9.498c18.846,16.81,33.168,28.947,46.134,37.465c0,0.075,0.075,0.075,0.151,0.075c5.126,3.392,10.026,6.181,14.926,8.443c5.503,2.563,11.081,3.92,16.81,3.92c7.237,0,14.021-2.186,19.675-6.181c5.729-4.146,9.875-10.101,11.76-16.81C420.18,387.694,418.899,378.724,414.376,370.658z M247.705,219.667c-1.055-9.348-1.508-19.072-1.357-29.324c0.151-9.724,3.694-16.283,8.895-16.283c3.92,0,8.066,3.543,9.95,10.327c0.528,2.035,0.905,4.372,0.98,7.01c0.151,3.166,0.075,6.483-0.075,9.875c-0.452,9.574-2.111,19.75-4.975,30.681c-1.734,7.011-3.995,14.323-6.784,21.936C251.173,243.186,248.911,231.803,247.705,219.667z M121.967,418.073c-1.282-3.166,0.151-9.272,7.991-16.81c11.986-11.458,30.756-20.504,56.914-27.364c-4.975,6.784-9.875,12.966-14.624,18.619c-7.237,8.744-14.172,16.132-20.429,21.71c-5.352,4.824-11.232,7.84-16.81,8.594c-0.98,0.151-1.96,0.226-2.94,0.226C127.168,423.049,123.173,421.089,121.967,418.073z M242.428,337.942l0.528-0.829l-0.829,0.151c0.151-0.377,0.377-0.754,0.603-1.055c3.166-5.352,7.161-12.212,11.458-20.127l0.377,0.829l0.98-2.035c3.166,4.523,6.634,8.971,10.252,13.267c1.734,2.035,3.543,3.995,5.352,5.955l-1.206,0.075l1.055,0.98c-3.091,0.226-6.332,0.528-9.574,0.829c-2.035,0.226-4.146,0.377-6.257,0.603C250.796,337.037,246.499,337.49,242.428,337.942z M369.297,384.98c-8.971-5.729-18.996-13.795-31.359-24.575c17.564,1.809,31.359,5.654,41.159,11.383c4.297,2.488,7.538,5.051,9.724,7.538c3.618,3.844,4.9,7.312,4.221,9.649c-0.603,2.337-3.241,3.92-6.483,3.92c-1.885,0-3.844-0.452-5.88-1.432c-3.468-1.658-7.086-3.694-10.93-6.181C369.598,385.282,369.448,385.131,369.297,384.98z"/></svg>`;

// A file's icon by its type or name: PDFs get their own, anything else a page.
const isPdf = (name: string, type = "") => type === "application/pdf" || /\.pdf$/i.test(name);
const fileIcon = (name: string, type = "") => (isPdf(name, type) ? PDF_ICON : icon("doc"));

// `key`, for the face: its place, unique in the page (gsn-comms-face.ts, faceIcon).
const icon = (name: IconName, key?: string) =>
  // Add reaction is the shapeshifting face (gsn-comms-face.ts), not an outline.
  name === "addReaction"
    ? faceIcon(false, key)
    : `<svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

// emoji-picker-element (a web component), self-hosted in quartz/static/vendor and fetched the
// first time a picker opens.
// Its colours come from the site's theme tokens (graphsociety.scss, emoji-picker).
const PICKER_JS = "/static/vendor/emoji-picker-element-1.29.1/index.js";
const PICKER_DATA = "/static/vendor/emoji-picker-element-data-1.8.0/en/emojibase/data.json";
type PickerDatabase = {
  getEmojiBySearchQuery(query: string): Promise<
    {
      unicode?: string;
      annotation?: string;
      shortcodes?: string[];
      tags?: string[];
    }[]
  >;
};
type PickerModule = { Database: new (options: { dataSource: string }) => PickerDatabase };
let pickerReady: Promise<PickerModule> | null = null;
const loadPicker = (): Promise<PickerModule> =>
  (pickerReady ??= import(/* @vite-ignore */ PICKER_JS).catch((e) => {
    pickerReady = null;
    throw e;
  }));

let emojiDatabase: PickerDatabase | undefined;
const searchStandardEmoji = async (query: string): Promise<EmojiSuggestion[]> => {
  const { Database } = await loadPicker();
  const database = (emojiDatabase ??= new Database({ dataSource: PICKER_DATA }));
  const matches = await database.getEmojiBySearchQuery(query);
  return matches.flatMap(({ unicode, shortcodes = [], annotation = "", tags = [] }) =>
    unicode
      ? (shortcodes.length ? shortcodes : [annotation.replace(/\s+/g, "_")])
          .filter(Boolean)
          .map((shortcode) => ({ value: unicode, shortcode, terms: [annotation, ...tags] }))
      : [],
  );
};

const clock = (ms: number) =>
  new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

function ago(ms: number): string {
  if (!ms) return "";
  const m = Math.max(0, Math.round((Date.now() - ms) / 60_000));
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  if (m < 1440) return `${Math.round(m / 60)}h`;
  if (m < 10080) return `${Math.round(m / 1440)}d`;
  return `${Math.round(m / 10080)}w`;
}

const online = (status: string | undefined) => status === "online" || status === "dnd";

// ---------- the message editor ----------
// A contenteditable box showing the draft's markdown as it is typed (gsn-comms-markdown.ts).
// The draft string is the truth: each change is read back as text, the box repainted, and
// the caret put back by its offset in the text. Inline emoji images count as their
// original shortcode, an atom (a link to a message shown as its pill) as the text it stands
// for, and newlines stay as text.

const SENTINEL = '<br data-s="">'; // lets a trailing newline (or nothing) take a line

const editorInner = (text: string) =>
  editHtml(text) + (text === "" || text.endsWith("\n") ? SENTINEL : "");

const editorEmojiKey = (node: Node) =>
  node.nodeName === "IMG" ? (node as Element).getAttribute("data-cm-editor-emoji") : null;
// The text an element drawn in place of some of the draft stands for: a custom emoji's
// shortcode, or an atom's (data-cm-editor-atom, uneditable, its text the attribute).
const editorAtomText = (node: Node) =>
  editorEmojiKey(node) ??
  (node.nodeType === Node.ELEMENT_NODE
    ? (node as Element).getAttribute("data-cm-editor-atom")
    : null);

// A caret beside an uneditable atom (a message link's pill, a custom emoji) with no text on
// that side, at the box's start or end, is not drawn: there is no text for it to sit in. A
// caret hold there gives it some: a zero-width space that stands for nothing in the draft.
const HOLD = "\u200b";
// The same character in the draft, right after a link to a message or room, ends it: the
// pill stands alone, as one letter, and text typed beside it is text (see serialize).
// URLs are matched up to it (gsn-comms-markdown.ts), so a sent message keeps the split.
const BOUND = HOLD;
// A link to a message or room at the end of some text: the text before a caret beside its pill.
const MSG_LINK_END =
  /https?:\/\/[^\s\u200b]*\/(?:chat|communications)(?:\.html)?\/?#(?:m\/[^/\s\u200b]+\/|r\/)[^/\s\u200b]+$/;
// The draft with text put in place of [start, end), and the offset after it, keeping a
// boundary between a link to a message and what is put right beside it (as serialize does
// for what is typed). A caret right after a pill may sit before its boundary: the text then
// goes after the boundary, beside the pill.
function spliceDraft(draft: string, start: number, end: number, text: string) {
  let before = draft.slice(0, start);
  let after = draft.slice(end);
  if (text && after.startsWith(BOUND) && MSG_LINK_END.test(before)) {
    before += BOUND;
    after = after.slice(1);
  }
  const lead = text && !/^\s/.test(text) && MSG_LINK_END.test(before) ? BOUND : "";
  const tail =
    after && !/^[\s\u200b]/.test(after) && MSG_LINK_END.test(before + lead + text) ? BOUND : "";
  const at = before.length + lead.length + text.length;
  return { draft: before + lead + text + tail + after, at };
}

const isCaretHold = (node: Node) =>
  node.nodeType === Node.ELEMENT_NODE && (node as Element).hasAttribute("data-cm-caret");

// The box's first (or last) leaf, or the atom it is in; null for an empty element.
function edgeOf(box: HTMLElement, last: boolean): Node | null {
  let n = last ? box.lastChild : box.firstChild;
  while (n?.nodeType === Node.ELEMENT_NODE && n.nodeName !== "BR" && editorAtomText(n) === null)
    n = last ? n.lastChild : n.firstChild;
  return n;
}

// Puts a caret hold at each end of the box that is an atom; returns the holds.
function holdCaret(box: HTMLElement): { first: Text | null; last: Text | null } {
  const hold = (last: boolean): Text | null => {
    const end = last ? box.lastChild : box.firstChild;
    if (end && isCaretHold(end)) return end.firstChild as Text | null;
    const edge = edgeOf(box, last);
    if (!edge || editorAtomText(edge) === null) return null;
    const span = document.createElement("span");
    span.setAttribute("data-cm-caret", "");
    span.textContent = HOLD;
    if (last) box.append(span);
    else box.prepend(span);
    return span.firstChild as Text;
  };
  return { first: hold(false), last: hold(true) };
}

// The text of the box, or of a fragment of it, as the browser may have left it mid-edit.
// A <br> that ends the box takes no line of its own: it is the browser's filler, such as the
// one Firefox puts in a box emptied by Backspace, not a newline typed (those are text here).
function serialize(root: Node): string {
  let out = "";
  let filler: Node | null = null;
  if (root.nodeType === Node.ELEMENT_NODE) {
    let last = root.lastChild;
    while (last?.lastChild && last.nodeName !== "BR") last = last.lastChild;
    if (last?.nodeName === "BR") filler = last;
  }
  // Where each link atom's text ends in `out`.
  const ends: number[] = [];
  const walk = (n: Node) => {
    for (const c of n.childNodes) {
      // Boundaries (and caret holds) are dropped, and written afresh below where they belong.
      if (c.nodeType === Node.TEXT_NODE) out += (c as Text).data.replaceAll(BOUND, "");
      else if (c.nodeName === "BR") {
        if (c !== filler && !(c as Element).hasAttribute("data-s")) out += "\n";
      } else if (c.nodeName === "IMG" || editorAtomText(c) !== null) {
        out += editorAtomText(c) ?? "";
        if (c.nodeName !== "IMG") ends.push(out.length);
      } else {
        if (/^(DIV|P)$/.test(c.nodeName) && out && !out.endsWith("\n")) out += "\n";
        walk(c);
      }
    }
  };
  walk(root);
  // A link atom is one thing: text right after it gets a boundary, so it does not run on
  // into the URL. Whitespace ends a URL anyway, and the end of the text needs none.
  for (const at of ends.reverse())
    if (at < out.length && !/\s/.test(out[at])) out = out.slice(0, at) + BOUND + out.slice(at);
  return out;
}

// The caret's (or a selection end's) offset in the box's text.
function offsetOf(box: HTMLElement, node: Node, offset: number): number {
  const range = document.createRange();
  range.selectNodeContents(box);
  range.setEnd(node, offset);
  return serialize(range.cloneContents()).length;
}

function selectionIn(box: HTMLElement): { start: number; end: number } | null {
  const sel = window.getSelection();
  if (!sel?.rangeCount || !box.contains(sel.anchorNode) || !box.contains(sel.focusNode))
    return null;
  const a = offsetOf(box, sel.anchorNode!, sel.anchorOffset);
  const f = offsetOf(box, sel.focusNode!, sel.focusOffset);
  return { start: Math.min(a, f), end: Math.max(a, f) };
}

function setCaret(box: HTMLElement, start: number, end = start) {
  const holds = holdCaret(box);
  const total = holds.last ? serialize(box).length : -1;
  const at = (target: number): [Node, number] => {
    if (target <= 0 && holds.first) return [holds.first, 0];
    if (target >= total && holds.last) return [holds.last, 0];
    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      // An atom counts as its text; what is drawn inside it is not the draft's.
      acceptNode: (node) =>
        node.parentElement?.closest("[data-cm-editor-atom]")
          ? NodeFilter.FILTER_REJECT
          : node.nodeType === Node.TEXT_NODE || editorAtomText(node)
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_SKIP,
    });
    let left = target;
    let last: [Node, number] = [box, 0];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) {
        const length = isCaretHold(node.parentNode!) ? 0 : (node as Text).data.length;
        if (left <= length) return [node, left];
        left -= length;
        last = [node, length];
      } else {
        const parent = node.parentNode!;
        const position = Array.from(parent.childNodes).indexOf(node as ChildNode);
        const length = editorAtomText(node)!.length;
        if (left <= length) return [parent, position + Number(left > length / 2)];
        left -= length;
        last = [parent, position + 1];
      }
    }
    return last;
  };
  const range = document.createRange();
  range.setStart(...at(start));
  range.setEnd(...at(end));
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}

// ---------- notes named in messages ----------

let notes: Record<string, Entry> | null = null;
const noteWaiters = new Set<() => void>();
if (typeof fetchData !== "undefined") {
  fetchData
    .then((data) => {
      notes = data;
      noteWaiters.forEach((fn) => fn());
    })
    .catch(() => {});
}

// A wikilink target or a URL path to a slug in the content index, or null.
function resolveNote(target: string): string | null {
  if (!notes) return null;
  let t = target
    .trim()
    .split("#")[0]
    .replace(/^\/+|\/+$/g, "");
  const base = (document.body.dataset.basepath ?? "").replace(/^\/+|\/+$/g, "");
  if (base && t.startsWith(base + "/")) t = t.slice(base.length + 1);
  t = t.replace(/\.(md|html)$/, "");
  if (t === "") t = "index";
  if (notes[t]) return t;
  if (notes[`${t}/index`]) return `${t}/index`;
  const lower = t.toLowerCase();
  const keys = Object.keys(notes);
  return (
    keys.find((k) => k.toLowerCase() === lower) ??
    keys.find((k) => k.toLowerCase().endsWith("/" + lower)) ??
    keys.find((k) => notes![k].title.toLowerCase() === lower.replace(/-/g, " ")) ??
    null
  );
}

function noteDesc(slug: string): string {
  // The content index holds HTML-escaped text; decode it so esc() doesn't escape it twice.
  const raw = new DOMParser().parseFromString(notes?.[slug]?.content ?? "", "text/html");
  const text = (raw.documentElement.textContent ?? "").replace(/\s+/g, " ").trim();
  // Enough to fill the card: the stylesheet ends it at two lines, wherever they fall.
  return text.slice(0, 400);
}

// A same-site URL's slug, or null.
function siteSlug(url: string): string | null {
  try {
    const u = new URL(url, window.location.href);
    return u.origin === window.location.origin ? resolveNote(decodeURIComponent(u.pathname)) : null;
  } catch {
    return null;
  }
}

const LINKS =
  /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]|(https?:\/\/[^\s<\u200b]+[^\s<\u200b.,;:!?)\]'"])/g;

// Every note a message names, in order of first mention.
function slugsIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(LINKS)) {
    const slug = m[1] ? resolveNote(m[1]) : siteSlug(m[3]);
    if (slug && !out.includes(slug)) out.push(slug);
  }
  return out;
}

// ---------- mount ----------

export function mountComms(opts: CommsOptions): () => void {
  const { panel, side, href } = opts;
  const ui = {
    room: "", // top-level room in view
    timeline: "", // the room or one of its threads, whose messages show
    view: "chat" as RoomView,
    forumQuery: "",
    forumSort: "top" as ForumSort,
    itemReply: "", // the comment whose reply box is open on an inquiry's page
    itemEdit: "", // my comment being edited in place on an inquiry's page
    itemDrafts: new Map<string, string>(), // reply drafts by the comment answered ("" the inquiry)
    itemFolded: new Set<string>(), // comments folded on inquiry pages
    commentSort: "top" as CommentSort, // the order of an inquiry's comments
    itemError: "",
    peopleMore: false,
    picker: false,
    pickerQuery: "",
    draft: "",
    replyTo: "",
    adding: "" as "" | "room" | "thread",
    addDraft: "",
    sendError: "",
    files: [] as Attachment[],
    cleared: null as { text: string } | null, // a draft wiped in one go, offered back
    away: false, // the feed is scrolled well back from its latest message
    asideOpen: false, // narrower screens: participants and linked notes as a drawer
    moreFor: "", // the message whose action bar is opened out into its full menu
    copied: "", // "<kind>:<message id>" just copied, for a moment's "Copied"
    confirmDelete: "", // the message whose Delete was pressed once and awaits a second press
    editing: "", // the message of mine whose text the composer holds, or ""
    // What the composer held before an edit began, given back when it ends.
    stash: null as null | { draft: string; replyTo: string },
    // A #m/… link to follow; `glide`: clicked in the feed, so it glides there (glideTo).
    jump: null as { room: string; id: string; tries: number; glide?: boolean } | null,
    renaming: "", // the key of the attachment being renamed
    descOpen: false, // the timeline's description, opened out under the header
    roomMenu: "" as "" | "open" | "mute" | "leave", // the header's "…" menu (and its submenu / confirm)
    search: null as string | null, // the local history search, when open
    select: null as Selection | null,
  };

  // ---- derived ----

  const topRooms = () =>
    [...comms.rooms.values()].filter((r) => !r.parent || !comms.rooms.has(r.parent));
  const threadsOf = (room: Room) =>
    [...comms.rooms.values()]
      .filter((r) => r.parent === room.id)
      .sort((a, b) => b.latest - a.latest);
  // The room has its own timeline. Inquiries are its Apron child rooms.
  const timelinesOf = (room: Room) => [room, ...threadsOf(room)];
  const userName = (id: string, fallback = id) => comms.users.get(id)?.name ?? fallback;
  const roomMessages = (room: Room) =>
    [room, ...threadsOf(room)]
      .flatMap((r) => comms.messages.get(r.id) ?? [])
      .sort((a, b) => a.at - b.at);

  // The participant whose profile card is open (below, with the emoji picker), and the card.
  let profile: HTMLElement | null = null;
  let profileFor = "";
  const collapsedRooms = new Set<string>();
  const inquiryGroups = ["pin", "order"] as const;
  type OrderGroup = (typeof inquiryGroups)[number];
  const inquiryPreferences = new Map<string, Set<string>>();
  const inquiryKey = () => `gsn-chat-inquiries:${comms.server || savedConfig().url}`;
  const savedInquiries = () => {
    const key = inquiryKey();
    let saved = inquiryPreferences.get(key);
    if (!saved) {
      saved = new Set<string>();
      try {
        const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
        if (Array.isArray(value)) {
          for (const entry of value) {
            if (
              typeof entry === "string" &&
              (entry.startsWith("pin:") || entry.startsWith("order:"))
            ) {
              saved.add(entry);
            }
          }
        }
      } catch {
        // Storage is unavailable or its value unreadable: keep the default.
      }
      inquiryPreferences.set(key, saved);
    }
    return saved;
  };
  // Both views (the side panel and "All n inquiries") use this order. Activity fills in only
  // where there is no saved order: first the side panel's shortlist, in the places it shows
  // them, then the threads I was last in.
  const groupedInquiries = (room: Room, saved: Set<string>) => {
    const inquiries = threadsOf(room);
    const byPin = new Map(inquiries.map((thread) => [`pin:${thread.id}`, thread]));
    const pin = [...saved].flatMap((entry) => {
      const thread = byPin.get(entry);
      return thread ? [thread] : [];
    });
    const order = inquiries.filter((thread) => !saved.has(`pin:${thread.id}`));
    const positions = new Map([...saved].map((entry, index) => [entry, index]));
    const shown = sidebarShown.get(roomKey(room.id)) ?? [];
    const recentIds = recentThreads();
    const last = Number.MAX_SAFE_INTEGER;
    const rankIn = (ids: string[], id: string) => {
      const i = ids.indexOf(id);
      return i < 0 ? last : i;
    };
    const index = new Map(inquiries.map((thread, i) => [thread.id, i]));
    order.sort(
      (a, b) =>
        (positions.get(`order:${a.id}`) ?? last) - (positions.get(`order:${b.id}`) ?? last) ||
        rankIn(shown, a.id) - rankIn(shown, b.id) ||
        rankIn(recentIds, a.id) - rankIn(recentIds, b.id) ||
        index.get(a.id)! - index.get(b.id)!,
    );
    return { pin, order };
  };

  const roomKey = (id: string) => `${inquiryKey()}\n${id}`;

  // The threads I have had open on this server, the latest first: with nothing pinned, the
  // side panel shows these.
  const recentKey = () => `gsn-chat-recent:${comms.server || savedConfig().url}`;
  let recent: { key: string; ids: string[] } | null = null;
  const recentThreads = () => {
    const key = recentKey();
    if (recent?.key !== key) {
      let ids: string[] = [];
      try {
        const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
        if (Array.isArray(value)) ids = value.filter((id): id is string => typeof id === "string");
      } catch {
        // Storage is unavailable or its value unreadable: keep the default.
      }
      recent = { key, ids };
    }
    return recent.ids;
  };
  // Which threads the side panel shows for each room, in the places they hold.
  const sidebarShown = new Map<string, string[]>();
  // Nothing pinned or ordered: the threads I was last in, the latest first. Once shown, they
  // keep their places; opening one of them changes nothing, and one opened from elsewhere
  // joins at the top, the last of them giving way.
  const updateShortlist = (room: Room) => {
    const threads = threadsOf(room);
    const byId = new Set(threads.map((thread) => thread.id));
    const recentIds = recentThreads();
    const rank = (id: string) => {
      const i = recentIds.indexOf(id);
      return i < 0 ? Number.MAX_SAFE_INTEGER : i;
    };
    const byRecency = threads
      .map((thread, i) => ({ id: thread.id, i }))
      .sort((a, b) => rank(a.id) - rank(b.id) || a.i - b.i)
      .map(({ id }) => id);
    const key = roomKey(room.id);
    let ids = (sidebarShown.get(key) ?? []).filter((id) => byId.has(id));
    if (!ids.length) ids = byRecency.slice(0, MAX_SIDEBAR_INQUIRIES);
    else if (byId.has(ui.timeline) && !ids.includes(ui.timeline)) ids = [ui.timeline, ...ids];
    ids = [...ids, ...byRecency.filter((id) => !ids.includes(id))].slice(0, MAX_SIDEBAR_INQUIRIES);
    sidebarShown.set(key, ids);
  };
  const markRecent = (id: string) => {
    const ids = recentThreads();
    if (ids[0] === id) return;
    const next = [id, ...ids.filter((other) => other !== id)].slice(0, 50);
    recent = { key: recentKey(), ids: next };
    try {
      localStorage.setItem(recentKey(), JSON.stringify(next));
    } catch {
      // Storage is unavailable: the choice lasts only for this visit.
    }
  };

  // A #r/… link waiting for its room to be known.
  let pendingRoom = "";

  const settle = () => {
    const linked = pendingRoom ? comms.rooms.get(pendingRoom) : undefined;
    if (linked) {
      pendingRoom = "";
      const roomId = linked.parent && comms.rooms.has(linked.parent) ? linked.parent : linked.id;
      if (ui.room !== roomId) ui.forumQuery = "";
      ui.room = roomId;
      collapsedRooms.delete(roomKey(ui.room));
      ui.timeline = linked.id;
    }
    // A message link picks its room and timeline (a thread's parent is the room).
    const jumpTo = ui.jump ? comms.rooms.get(ui.jump.room) : undefined;
    if (jumpTo && ui.timeline !== jumpTo.id) {
      ui.room = jumpTo.parent && comms.rooms.has(jumpTo.parent) ? jumpTo.parent : jumpTo.id;
      collapsedRooms.delete(roomKey(ui.room));
      ui.timeline = jumpTo.id;
    }
    const tops = topRooms();
    let room = comms.rooms.get(ui.room);
    if (!room || room.parent) {
      room = tops.find((r) => r.joined) ?? tops[0];
      ui.room = room?.id ?? "";
      ui.timeline = "";
    }
    if (!room) return;
    void comms.loadThreads(room.id);
    if (ui.view === "forum") comms.loadTallies(threadsOf(room).map((t) => t.id));
    const lines = timelinesOf(room);
    if (!lines.some((r) => r.id === ui.timeline)) ui.timeline = room.id;
    // An inquiry's page is for an inquiry: the room itself goes back to its forum.
    if (ui.view === "item" && ui.timeline === room.id) ui.view = "forum";
    if (ui.view === "item") comms.loadTallies([ui.timeline]);
    comms.setActive(ui.view === "chat" || ui.view === "item" ? ui.timeline : "");
    syncHash();
  };

  // The address names the open room or thread (#r/<id>), as apron-web's #room= does, so a
  // message link (#m/…) followed earlier does not linger after moving on. Replaced, not
  // pushed: switching rooms adds no history entries. Left alone while a room or message
  // link is still being resolved.
  const syncHash = () => {
    if (pendingRoom || ui.jump || !ui.timeline) return;
    const want =
      ui.view === "chat"
        ? `#r/${encodeURIComponent(ui.timeline)}`
        : ui.view === "item"
          ? `#item/${encodeURIComponent(ui.timeline)}`
          : `#${ui.view}/${encodeURIComponent(ui.room)}`;
    if (window.location.hash !== want) window.history.replaceState(window.history.state, "", want);
  };

  // ---- side panel ----

  const unreadDot = (count: number) =>
    count
      ? '<span class="gsn-cm-unread-dot"><span class="gsn-sr">Unread messages</span></span>'
      : "";
  const roomUnread = (room: Room, expanded: boolean) =>
    room.unread +
    (expanded ? 0 : threadsOf(room).reduce((count, inquiry) => count + inquiry.unread, 0));

  const unreadCount = (count: number) =>
    count
      ? `<span class="gsn-cm-inquiry-unread" aria-label="${count} unread messages">${count > 99 ? "99+" : count}</span>`
      : "";

  // The account card: who I am here, my status, and the way into Preferences.
  const renderMe = () => {
    if (!opts.me) return;
    const you = comms.me;
    const { label, dot } = presence();
    const name = you?.name || savedConfig().name || "Guest";
    opts.me.innerHTML = `
      <button type="button" class="gsn-cm-me" data-cm="settings" aria-haspopup="dialog" title="Preferences">
        <span class="gsn-cm-me-av">${avatarHtml({ id: you?.id ?? name, name, avatar: you?.avatar })}<span class="gsn-cm-dot ${dot}"></span></span>
        <span class="gsn-cm-me-text"><b>${esc(name)}</b><small>${esc(label)}</small></span>
        ${icon("gear")}
        <span class="gsn-sr">Preferences</span>
      </button>`;
  };

  // The room row opens its timeline, with a shortlist directly beneath it.
  const renderSide = () => {
    const current = comms.rooms.get(ui.room);
    const saved = savedInquiries();
    const adder = (kind: "room" | "thread") => {
      const label = kind === "room" ? "Room" : "Inquiry";
      return ui.adding === kind
        ? `<form class="gsn-cm-adder" data-cm-form="add"><input name="title" placeholder="${label} title" aria-label="New ${label.toLowerCase()} title" value="${esc(ui.addDraft)}" maxlength="${TITLE_MAX}" /></form>`
        : "";
    };
    const roomContents = (room: Room) => {
      const threads = threadsOf(room);
      if (threads.some((thread) => thread.id === ui.timeline)) markRecent(ui.timeline);
      const arranged = threads.some(
        (thread) => saved.has(`pin:${thread.id}`) || saved.has(`order:${thread.id}`),
      );
      if (!arranged) updateShortlist(room);
      const groups = groupedInquiries(room, saved);
      const inquiries = inquiryGroups.flatMap((group) => groups[group]);
      const activeIndex = inquiries.findIndex((inquiry) => inquiry.id === ui.timeline);
      const activeIsUnpinned = activeIndex >= groups.pin.length;
      const visibleCount = Math.max(
        MAX_SIDEBAR_INQUIRIES,
        groups.pin.length + Number(activeIsUnpinned),
      );
      if (groups.pin.length && activeIndex > 0) {
        const [activeInquiry] = inquiries.splice(activeIndex, 1);
        inquiries.unshift(activeInquiry);
      }
      const shown = inquiries.slice(0, visibleCount);
      const hiddenUnread = inquiries
        .slice(visibleCount)
        .reduce((count, inquiry) => count + inquiry.unread, 0);
      return `<div class="gsn-cm-room-contents">
        ${readOnly() ? "" : adder("thread")}
        <ul class="gsn-cm-inquiries">${shown
          .map(
            (inquiry) => `<li>
          <button type="button" class="gsn-cm-item${inquiry.id === ui.timeline ? " on" : ""}" data-cm-thread="${esc(inquiry.id)}" aria-current="${inquiry.id === ui.timeline}">
            <span class="gsn-cm-inquiry-mark" aria-hidden="true"></span>
            <span class="gsn-cm-name">${wordsHtml(inquiry.title)}</span>${unreadCount(inquiry.unread)}
          </button></li>`,
          )
          .join("")}</ul>
        <button type="button" class="gsn-cm-inquiry-action" data-cm="inquiry-index" aria-haspopup="dialog">All ${inquiries.length} ${inquiries.length === 1 ? "inquiry" : "inquiries"} <span aria-hidden="true">→</span>${unreadCount(hiddenUnread)}</button>
      </div>`;
    };
    const roomRow = (r: Room) => {
      const active = r.id === current?.id;
      const open = active && !collapsedRooms.has(roomKey(r.id));
      const revealId = `gsn-room-inquiries-${encodeURIComponent(r.id)}`;
      return `<li class="gsn-cm-room${active ? " active" : ""}">
        <div class="gsn-cm-room-row${ui.timeline === r.id ? " on" : ""}">
          <button type="button" class="gsn-cm-room-toggle" data-cm="toggle-room" data-room="${esc(r.id)}" aria-label="${open ? "Collapse" : "Expand"} ${esc(r.title)}" aria-expanded="${open}"${active ? ` aria-controls="${revealId}"` : ""}>${icon("chevron")}</button>
          <button type="button" class="gsn-cm-item" data-cm-room="${esc(r.id)}" aria-current="${ui.timeline === r.id}"><span class="gsn-cm-name">${wordsHtml(r.title)}</span>${isMuted(r.id) ? `<span class="gsn-cm-muted" title="Muted">${icon("bellOff")}</span>` : ""}<span class="gsn-cm-room-unread">${unreadDot(roomUnread(r, open))}</span></button>
          ${!readOnly() ? `<button type="button" class="gsn-cm-add" data-cm-add="thread" data-room="${esc(r.id)}" aria-label="New inquiry in ${esc(r.title)}" title="New inquiry" aria-expanded="${open && ui.adding === "thread"}">${icon("plus")}</button>` : ""}
        </div>
        ${active ? `<div id="${revealId}" class="gsn-cm-room-reveal" data-open="${open}"${open ? "" : " inert"}><div class="gsn-cm-room-reveal-clip">${roomContents(r)}</div></div>` : ""}
      </li>`;
    };
    const otherRow = (r: Room) =>
      `<li><button type="button" class="gsn-cm-item away${r.id === current?.id ? " on" : ""}" data-cm-room="${esc(r.id)}" title="Open ${esc(r.title)}"><span class="gsn-cm-name">${wordsHtml(r.title)}<small>${r.members.size} member${r.members.size === 1 ? "" : "s"}</small></span></button></li>`;
    const tops = topRooms();
    const joined = tops.filter((r) => r.joined && !r.private);
    const privateRooms = tops.filter((r) => r.joined && r.private);
    // A room I opened without joining stays among the rooms while it is open.
    const others = tops.filter((r) => !r.joined && r.id !== current?.id);
    if (current && !current.joined) joined.push(current);
    side.innerHTML = `
      <section class="gsn-cm-sec">
        <header>
          <h3>Rooms</h3>
          ${readOnly() ? "" : `<button type="button" class="gsn-cm-add" data-cm-add="room" aria-label="New room" title="New room">${icon("plus")}</button>`}
        </header>
        ${adder("room")}
        <ul class="gsn-cm-rooms">${joined.map(roomRow).join("") || `<li class="gsn-cm-quiet">No rooms yet.</li>`}</ul>
      </section>
      ${
        privateRooms.length
          ? `<section class="gsn-cm-sec"><header><h3>Private</h3></header><ul class="gsn-cm-rooms">${privateRooms.map(roomRow).join("")}</ul></section>`
          : ""
      }
      ${
        others.length
          ? `<section class="gsn-cm-sec"><header><h3>Other rooms</h3></header><ul class="gsn-cm-rooms">${others.map(otherRow).join("")}</ul></section>`
          : ""
      }`;
  };

  // Update the mounted panel in place so reversing a chevron mid-transition is smooth.
  const setRoomReveal = (room: Room, button: HTMLElement, open: boolean) => {
    const row = button.closest(".gsn-cm-room");
    const reveal = row?.querySelector<HTMLElement>(".gsn-cm-room-reveal");
    if (!reveal) return;
    reveal.dataset.open = String(open);
    reveal.inert = !open;
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", `${open ? "Collapse" : "Expand"} ${room.title}`);
    const unread = row?.querySelector(".gsn-cm-room-unread");
    if (unread) unread.innerHTML = unreadDot(roomUnread(room, open));
    if (!open && ui.adding === "thread") {
      ui.adding = "";
      ui.addDraft = "";
      reveal.querySelector(".gsn-cm-adder")?.remove();
      row?.querySelector('[data-cm-add="thread"]')?.setAttribute("aria-expanded", "false");
    }
  };

  // ---- stage ----

  const card = (slug: string) => `
    <a class="gsn-cm-card" href="${esc(href(slug))}">
      ${icon("doc")}
      <span><b>${esc(notes?.[slug]?.title ?? slug)}</b><small>${esc(noteDesc(slug))}</small></span>
      ${icon("out")}
    </a>`;

  // A [[link]] to a note the site does not have yet: the same card, with the way to write it
  // in the content repository (GitHub's new-file page, the name filled in).
  const CONTENT_REPO = "https://github.com/graphsociety/content";
  const missingCard = (target: string) => {
    const name = target.split("#")[0].trim();
    // Note files are lowercase: [[Hello world]] is hello-world.md.
    const file =
      name
        .toLowerCase()
        .replace(/^\/+|\/+$/g, "")
        .replace(/\.md$/, "")
        .replace(/\s+/g, "-") + ".md";
    const url = `${CONTENT_REPO}/new/main?filename=${encodeURIComponent(file)}`;
    return `
    <div class="gsn-cm-card missing">
      ${icon("doc")}
      <span><b>${esc(name)}</b><small>This note doesn't exist yet.</small></span>
      <a class="gsn-cm-card-act" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="Write ${esc(file)} in graphsociety/content">Create it${icon("plus")}</a>
    </div>`;
  };

  // Markdown, with links; each paragraph is followed by cards for the notes it names.
  // A link to a message (…/chat#m/<room>/<id>) or to a room or thread (…/chat#r/<room>),
  // from any host the site is served on, as a pill naming where it points: room › thread,
  // then, for a message, the arrow back to it. No card: the pill is the link.
  // In the editor (`inEditor`) it is an atom: uneditable, standing for the URL (serialize),
  // and not a link, so a click puts the caret by it rather than going there.
  const msgLinkHtml = (url: string, inEditor = false) => {
    const m =
      /\/(?:chat|communications)(?:\.html)?\/?#(?:m\/([^/\s]+)\/([^/\s]+)|r\/([^/\s]+))$/.exec(url);
    if (!m) return "";
    let roomId = "",
      id = "";
    try {
      roomId = decodeURIComponent(m[1] ?? m[3]);
      id = m[2] ? decodeURIComponent(m[2]) : "";
    } catch {
      return "";
    }
    const room = comms.rooms.get(roomId);
    const parent = room?.parent ? comms.rooms.get(room.parent) : undefined;
    const sep = `<span class="gsn-cm-ml-sep" aria-hidden="true">›</span>`;
    const where = room
      ? parent
        ? `${icon("hash")}<span>${esc(parent.title)}</span>${sep}${icon("thread")}<span>${esc(room.title)}</span>`
        : `${icon("hash")}<span>${esc(room.title)}</span>`
      : `${icon("hash")}<span>unknown room</span>`;
    const target = id ? comms.findMessage(id) : undefined;
    const tip = !id
      ? room
        ? `Go to ${parent ? `${parent.title} › ${room.title}` : room.title}`
        : "Go to room"
      : target
        ? `${userName(target.from.id, target.from.name)}: ${target.text.replace(/\s+/g, " ").slice(0, 120)}`
        : "Jump to message";
    const inner = id
      ? `${where}<span class="gsn-cm-ml-msg" aria-label="message">${icon("replyTo")}</span>`
      : where;
    if (inEditor)
      return `<span class="gsn-cm-msglink" contenteditable="false" data-cm-editor-atom="${esc(url)}" title="${esc(tip)}">${inner}</span>`;
    const local = id
      ? `${href("chat")}#m/${encodeURIComponent(roomId)}/${encodeURIComponent(id)}`
      : `${href("chat")}#r/${encodeURIComponent(roomId)}`;
    return `<a class="gsn-cm-msglink" href="${esc(local)}" data-cm-goto="${esc(roomId)}"${id ? ` data-id="${esc(id)}"` : ""} title="${esc(tip)}">${inner}</a>`;
  };

  // The start of a replied-to message, on one line: note links as their names and links
  // to messages as their pills.
  // A message replied to with no text, in the reply's quote: its first embed, named. A
  // terminal by its icon, title and status; anything else by its title (an upload's file
  // name, a link's page), or as an attachment.
  const quoteEmbedHtml = (m: Message) => {
    const e = m.embeds[0];
    if (!e) return "";
    if (e.kind === "terminal")
      return `<span class="gsn-cm-quote-embed">${icon("terminal")}${esc(e.title || "Terminal")}<span class="gsn-cm-quote-meta">${terminalStatus(e, !!e.url && serverOrigin(e.url))}</span></span>`;
    const name = e.og?.title || e.title;
    return name ? esc(name) : "<i>Attachment</i>";
  };
  const quoteHtml = (text: string, max = 90) => {
    const flat = text.replace(/\s+/g, " ").trim();
    let out = "";
    let left = max;
    let last = 0;
    for (const m of flat.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|https?:\/\/[^\s\u200b]+/g)) {
      if (left <= 0) break;
      const plain = flat.slice(last, m.index);
      out += wordsHtml(plain.slice(0, left));
      left -= plain.length;
      last = m.index! + m[0].length;
      if (left <= 0) break;
      if (m[1]) {
        // A [[note]] as the message shows it: muted brackets, the name in the link's colour
        // (not a link: the quote itself goes to the message).
        const name = (m[2] ?? m[1]).slice(0, left);
        const mark = (t: string) => `<span class="gsn-cm-wiki-mark">${t}</span>`;
        out +=
          notes === null || resolveNote(m[1])
            ? `<span class="gsn-cm-wiki">${mark("[[")}${esc(name)}${mark("]]")}</span>`
            : `<span class="gsn-cm-broken">${esc(`[[${name}]]`)}</span>`;
        left -= name.length + 4;
        continue;
      }
      const pill = msgLinkHtml(m[0]);
      out += pill || esc(m[0].slice(0, left));
      left -= pill ? 12 : m[0].length;
    }
    if (left > 0) out += wordsHtml(flat.slice(last).slice(0, left));
    return out;
  };

  // A custom emoji as its image, a line high in text (ext:emoji); null for a key the
  // server's catalog does not have. A still copy stands in when motion is reduced.
  const customEmojiHtml = (key: string, inEditor = false) => {
    const e = comms.emoji.get(key);
    if (!e) return null;
    const still = e.staticUrl && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ratio = e.width && e.height ? ` style="aspect-ratio:${e.width}/${e.height}"` : "";
    const editorData = inEditor
      ? ` contenteditable="false" data-cm-editor-emoji="${esc(key)}"`
      : "";
    return `<img class="gsn-cm-ce" src="${esc(still ? e.staticUrl! : e.url)}" alt="${esc(key)}" title="${esc(e.alt ?? key)}" loading="lazy" referrerpolicy="no-referrer" draggable="false"${ratio}${editorData} />`;
  };
  setEmojiRenderer((key, mode) => customEmojiHtml(key, mode === "edit"));
  // A link to a message in the draft reads as its pill, as it will once sent.
  setEditUrlRenderer((url) => msgLinkHtml(url, true) || null);
  // "@user_id" of a user this client knows reads as their current name.
  setMentionResolver((id) => {
    const u = comms.users.get(id);
    return u ? { name: u.name, me: u.id === comms.me?.id } : null;
  });
  // A reaction: a custom emoji's image, or the emoji itself.
  const emojiHtml = (emoji: string) => customEmojiHtml(emoji) ?? esc(emoji);
  // A line of plain words, such as a title, with the server's custom emoji in it drawn.
  const wordsHtml = (text: string) =>
    text
      .split(/(:[A-Za-z0-9_+-]+:)/)
      .map((part, i) => (i % 2 ? emojiHtml(part) : esc(part)))
      .join("");

  // Markdown, with links. A [[link]] stays in the prose as written, brackets and all; the
  // notes the message names follow it as cards, like a link's embed.
  const formatText = (text: string) => {
    const named: string[] = [];
    const missing: string[] = [];
    const link: LinkRenderer = ({ wiki, raw, url }) => {
      if (wiki) {
        const slug = resolveNote(wiki);
        // Not in the site's index (once it has loaded): muted in the prose, a card to write it.
        if (!slug && notes) {
          const key = wiki.split("#")[0].trim().toLowerCase();
          if (key && !missing.some((m) => m.split("#")[0].trim().toLowerCase() === key))
            missing.push(wiki);
        }
        if (!slug) return `<span class="gsn-cm-broken">${esc(raw)}</span>`;
        if (!named.includes(slug)) named.push(slug);
        // The brackets in the muted colour of a missing link; the name itself in the text's.
        const mark = (t: string) => `<span class="gsn-cm-wiki-mark">${t}</span>`;
        return `<a class="gsn-cm-wiki" href="${esc(href(slug))}">${mark("[[")}${esc(raw.slice(2, -2))}${mark("]]")}</a>`;
      }
      const permalink = msgLinkHtml(url!);
      if (permalink) return permalink;
      const slug = siteSlug(url!);
      if (slug && !named.includes(slug)) named.push(slug);
      return slug
        ? `<a href="${esc(href(slug))}">${esc(notes?.[slug]?.title ?? url!)}</a>`
        : `<a href="${esc(url!)}" target="_blank" rel="noopener noreferrer">${esc(url!)}</a>`;
    };
    const html = messageParagraphs(text)
      .map((para) => viewBlocks(para, link))
      .join("");
    return { html, cards: named.map(card).join("") + missing.map(missingCard).join("") };
  };

  // A message's text block, then the cards for the notes it names.
  const textHtml = (text: string, m?: Message) => {
    const { html, cards } = formatText(text);
    return `<div class="gsn-cm-text">${m ? editedMark(html, m) : html}</div>${cards}`;
  };

  // An uploaded file: an image as itself, anything else as a file card; a placeholder
  // while its upload is still arriving.
  // Whether a media URL is the server's own (or a same-site one): og media from other
  // origins is not loaded (§4.8.1), so a link's preview never pings a third party.
  const ownMedia = (url: string) => {
    try {
      const u = new URL(url, window.location.href);
      const server = comms.server ? new URL(comms.server.replace(/^ws/, "http")) : null;
      return u.host === window.location.host || (!!server && u.host === server.host);
    } catch {
      return false;
    }
  };

  // A YouTube video's id and start time from a watch, short, live, embed or youtu.be link.
  const youtube = (url: string): { id: string; start: number } | null => {
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      return null;
    }
    const host = u.hostname.replace(/^(www|m|music)\./, "");
    let id = "";
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v") ?? "";
      else id = /^\/(?:shorts|live|embed)\/([^/]+)/.exec(u.pathname)?.[1] ?? "";
    }
    if (!/^[\w-]{11}$/.test(id)) return null;
    // t=90, t=1m30s or start=90
    const t = u.searchParams.get("t") ?? u.searchParams.get("start") ?? "";
    const hms = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t);
    const start = hms
      ? Number(hms[1] ?? 0) * 3600 + Number(hms[2] ?? 0) * 60 + Number(hms[3] ?? 0)
      : 0;
    return { id, start };
  };

  // The YouTube videos a message links, each once, in order.
  const videosIn = (text: string) => {
    const seen = new Set<string>();
    const out: { id: string; start: number }[] = [];
    for (const [url] of text.matchAll(/https?:\/\/[^\s<>()\]\u200b]+/g)) {
      const v = youtube(url);
      if (v && !seen.has(v.id)) {
        seen.add(v.id);
        out.push(v);
      }
    }
    return out;
  };

  // A video's title and channel, from YouTube's oEmbed (it allows cross-origin reads).
  // Fetched once per video; a redraw shows them when they arrive.
  type VideoMeta = { title: string; author: string; authorUrl: string };
  const videoMeta = new Map<string, VideoMeta | null>();
  const loadVideoMeta = (id: string) => {
    if (videoMeta.has(id)) return;
    videoMeta.set(id, null);
    const watch = `https://www.youtube.com/watch?v=${id}`;
    fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j || typeof j.title !== "string") return;
        videoMeta.set(id, {
          title: j.title,
          author: typeof j.author_name === "string" ? j.author_name : "",
          authorUrl: typeof j.author_url === "string" ? j.author_url : "",
        });
        schedule();
      })
      .catch(() => {});
  };

  // A video as a card, as Discord shows one: YouTube, the channel, the title, and the
  // thumbnail with a play button; a click plays it in place (playVideo).
  const videoHtml = (v: { id: string; start: number }, fallbackTitle?: string) => {
    loadVideoMeta(v.id);
    const meta = videoMeta.get(v.id);
    const watch = `https://www.youtube.com/watch?v=${esc(v.id)}${v.start ? `&amp;t=${v.start}s` : ""}`;
    const title = meta?.title ?? fallbackTitle ?? "";
    return `<div class="gsn-cm-yt">
      <small>YouTube</small>
      ${meta?.author ? (meta.authorUrl ? `<a class="gsn-cm-yt-author" href="${esc(meta.authorUrl)}" target="_blank" rel="noopener noreferrer">${esc(meta.author)}</a>` : `<span class="gsn-cm-yt-author">${esc(meta.author)}</span>`) : ""}
      ${title ? `<a class="gsn-cm-yt-title" href="${watch}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>` : ""}
      <div class="gsn-cm-yt-frame">
        <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer" />
        <span class="gsn-cm-yt-btns">
          <button type="button" data-cm-yt="${esc(v.id)}" data-start="${v.start}" aria-label="Play${title ? ` ${esc(title)}` : " the video"}" title="Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button>
          <a href="${watch}" target="_blank" rel="noopener noreferrer" aria-label="Open on YouTube" title="Open on YouTube">${icon("out")}</a>
        </span>
      </div>
    </div>`;
  };

  const playVideo = (button: HTMLElement) => {
    const box = button.closest(".gsn-cm-yt-frame");
    if (!box) return;
    const params = new URLSearchParams({ autoplay: "1", rel: "0" });
    const start = Number(button.dataset.start);
    if (start > 0) params.set("start", String(start));
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(button.dataset.cmYt!)}?${params}`;
    frame.title = "YouTube video";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    // Swapped in place: the row's markup stays the stand-in's, so redraws keep this node.
    box.classList.add("playing");
    box.replaceChildren(frame);
  };

  // A link's preview: where it is from, its title and description, and its image when the
  // server hosts it.
  const linkCardHtml = (e: Message["embeds"][number], { showImage = true } = {}) => {
    const og = e.og!;
    let site = og.site;
    if (!site) {
      try {
        site = new URL(e.url!).hostname.replace(/^www\./, "");
      } catch {
        // Not a URL: the card names no site.
      }
    }
    let img: typeof e.image;
    if (showImage) {
      if (e.imagePreview?.startsWith("blob:")) img = { ...e.image, url: e.imagePreview };
      else if (e.image && ownMedia(e.image.url)) img = e.image;
    }
    const color = e.color && /^#[\da-f]{6}$/i.test(e.color) ? e.color : undefined;
    return `<a class="gsn-cm-og${img ? " has-img" : ""}"${color ? ` style="--gsn-og-color:${color}"` : ""} href="${esc(e.url!)}" target="_blank" rel="noopener noreferrer">
      <span class="gsn-cm-og-text">
        ${site ? `<small>${esc(site)}</small>` : ""}
        ${og.title ? `<b>${esc(og.title)}</b>` : ""}
        ${og.description ? `<span class="gsn-cm-og-desc">${esc(og.description)}</span>` : ""}
      </span>
      ${img ? `<img src="${esc(img.url)}" alt="${esc(img.alt ?? "")}"${img.width && img.height ? ` width="${img.width}" height="${img.height}"` : ""} loading="lazy" referrerpolicy="no-referrer" />` : ""}
    </a>`;
  };

  // A message's videos, then its embeds; a link preview of a video shown above is left out.
  const embedsHtml = (m: Message) => {
    const videos = videosIn(
      m.embeds
        .filter((e) => e.kind === "link")
        .map((e) => e.url ?? "")
        .join("\n"),
    );
    const ids = new Set(videos.map((v) => v.id));
    const embeds = m.embeds.filter(
      (e) =>
        !e.previewImage && !(e.kind !== "upload" && e.url && ids.has(youtube(e.url)?.id ?? "")),
    );
    const ogTitle = (id: string) =>
      m.embeds.find((e) => e.url && youtube(e.url)?.id === id)?.og?.title;
    // Each embed in a box carrying, on my own messages, a hover × that removes it (removeEmbed).
    const me = comms.me?.id;
    const removable = !readOnly() && !!me && m.from.id === me && !m.notice;
    const boxed = (html: string, embedId?: string) =>
      `<div class="gsn-cm-embed">${html}${
        removable && embedId
          ? `<button type="button" class="gsn-cm-embed-x" data-cm-embed-remove="${esc(m.id)}" data-embed="${esc(embedId)}" aria-label="Remove embed" data-tip="Remove embed">${icon("close")}</button>`
          : ""
      }</div>`;
    const html =
      videos
        .map((v) =>
          boxed(
            videoHtml(v, ogTitle(v.id)),
            m.embeds.find((e) => e.kind === "link" && e.url && youtube(e.url)?.id === v.id)?.id,
          ),
        )
        .join("") + embeds.map((e) => boxed(embedHtml(e, m), e.url ? e.id : undefined)).join("");
    return html ? `<div class="gsn-cm-embeds">${html}</div>` : "";
  };

  // Whether a URL is on the chat server's origin: live text loads from nowhere else (§4.8.5).
  const serverOrigin = (url: string) => {
    try {
      return (
        !!comms.server && new URL(url).host === new URL(comms.server.replace(/^ws/, "http")).host
      );
    } catch {
      return false;
    }
  };

  // Folds a terminal card to its title bar, or opens it, the screen sliding shut or open
  // from wherever it is (a second click mid-way turns it back). The `closed` class, which
  // hides the screen, goes on once it has slid shut. Instant when motion is reduced.
  const foldTerminal = (card: HTMLElement, closed: boolean) => {
    const scroll = card.querySelector<HTMLElement>(".gsn-cm-term-scroll");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!scroll || still) {
      card.classList.toggle("closed", closed);
      if (closed) card.scrollIntoView({ block: "nearest" });
      return;
    }
    const from = scroll.getBoundingClientRect().height;
    for (const a of scroll.getAnimations()) a.cancel();
    card.classList.remove("closed");
    const to = closed ? 0 : scroll.getBoundingClientRect().height;
    const slide = scroll.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: Math.min(320, 140 + Math.abs(to - from) * 0.3),
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
    scroll.style.overflow = "hidden";
    slide.onfinish = () => {
      scroll.style.overflow = "";
      if (closed) {
        card.classList.add("closed");
        // Folding a long one keeps its title bar in view.
        card.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    };
  };

  // A terminal: its title, led by the chevron that folds it to its title bar, its status,
  // Copy and Expand, over the screen (scrolling within its box) that mountTerminals fills
  // after the redraw (gsn-comms-terminal.ts). Which terminals are folded outlives the redraws.
  const closedTerms = new Set<string>();
  const terminalHtml = (e: Message["embeds"][number], m: Message) => {
    const key = `${m.id}:${e.id}`;
    const status = terminalStatus(e, !!e.url && serverOrigin(e.url));
    const closed = closedTerms.has(key);
    return `<div class="gsn-cm-term${status === "Live" ? " live" : ""}${closed ? " closed" : ""}">
      <header><button type="button" class="gsn-cm-term-fold" data-cm-term="fold" data-key="${esc(key)}" aria-expanded="${!closed}" aria-label="${closed ? "Show the output" : "Hide the output"}" title="${closed ? "Show the output" : "Hide the output"}">${icon("chevron")}</button><b>${esc(e.title || "Terminal")}</b><span class="gsn-cm-term-status" data-term-status="${esc(key)}">${status}</span><button type="button" data-cm-term="copy" data-key="${esc(key)}" aria-label="Copy the output" title="Copy">${icon("copy")}</button><button type="button" data-cm-term="expand" data-key="${esc(key)}" data-title="${esc(e.title)}" aria-label="Show full screen" title="Expand">${icon("expand")}</button></header>
      <div class="gsn-cm-term-scroll"><div class="gsn-cm-term-screen" data-term-key="${esc(key)}"></div></div>
    </div>`;
  };

  const embedHtml = (e: Message["embeds"][number], m: Message) => {
    if (e.kind === "terminal") return terminalHtml(e, m);
    if (e.kind === "link" && e.url) {
      // Older messages and cards sent while an API was unavailable may only
      // have a title. Fill their missing details in the client as well.
      const fetched =
        !e.og?.description || !e.image || !e.color
          ? linkPreviews.get(comms.server, e.url)
          : undefined;
      return linkCardHtml({
        ...e,
        color: e.color ?? fetched?.color,
        image: e.image ?? fetched?.image,
        imagePreview: !e.imageEmbedId ? fetched?.imagePreview : undefined,
        og: { title: e.title, ...e.og, ...fetched?.og },
      });
    }
    if (e.kind !== "upload" && e.url && e.og) return linkCardHtml(e);
    if (!e.url)
      return `<div class="gsn-cm-file pending">${icon("clip")}<span>Uploading ${esc(e.title)}…</span></div>`;
    if (e.image) {
      const w = e.image.width ?? 320;
      const h = e.image.height ?? 200;
      return `<a class="gsn-cm-shot" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer" title="${esc(e.title)}"><img src="${esc(e.image.url)}" alt="${esc(e.image.alt ?? e.title)}" width="${w}" height="${h}" loading="lazy" referrerpolicy="no-referrer" style="aspect-ratio:${w}/${h};width:min(100%, ${Math.min(w, Math.round((320 * w) / h))}px)" /></a>`;
    }
    return `<a class="gsn-cm-file${isPdf(e.title) ? " pdf" : ""}" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${fileIcon(e.title)}<span>${esc(e.title)}</span>${icon("out")}</a>`;
  };

  // A thread in its room's feed: its title, what is new in it, and when it last moved.
  const threadChip = (t: Room) =>
    `<button type="button" class="gsn-cm-thread-chip" data-cm-thread="${esc(t.id)}" title="Open the thread ${esc(t.title)}"><span class="gsn-cm-thread-arrow" aria-hidden="true">↳</span><b>${wordsHtml(t.title)}</b>${t.unread ? `<span class="gsn-cm-thread-new">${t.unread} new</span>` : ""}<time>${esc(ago(t.latest) || "")}</time></button>`;

  // ---- joins, leaves and days between messages ----

  const dayLabel = (ms: number) => {
    const d = new Date(ms);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric",
      ...(d.getFullYear() === today.getFullYear() ? {} : { year: "numeric" }),
    });
  };

  // "a and b (@guest_4) joined · c left": a name shows its user ID when it is not the ID.
  const peopleList = (people: { id: string; name: string }[]) => {
    const named = [...new Map(people.map((p) => [p.id, p])).values()].map((p) => {
      const name = comms.users.get(p.id)?.name ?? p.name;
      return `<b>${esc(name)}</b>${name !== p.id ? ` <span>(@${esc(p.id)})</span>` : ""}`;
    });
    if (named.length > EVENT_NAMES) {
      const rest = [...new Map(people.map((p) => [p.id, p])).values()]
        .slice(EVENT_NAMES - 1)
        .map((p) => comms.users.get(p.id)?.name ?? p.name);
      return `${named.slice(0, EVENT_NAMES - 1).join(", ")} and <abbr title="${esc(rest.join(", "))}">${rest.length} others</abbr>`;
    }
    return named.length > 1 ? `${named.slice(0, -1).join(", ")} and ${named.at(-1)}` : named[0];
  };

  // One line for a run of joins and leaves. Someone who came and went within the run (a
  // guest reloading, say) is left out; what remains is each person's net change.
  const eventsHtml = (events: MemberEvent[]) => {
    const net = new Map<
      string,
      { who: { id: string; name: string }; first: boolean; last: boolean }
    >();
    for (const e of events) {
      for (const who of e.joined) {
        const n = net.get(who.id);
        net.set(who.id, { who, first: n ? n.first : true, last: true });
      }
      for (const who of e.left) {
        const n = net.get(who.id);
        net.set(who.id, { who, first: n ? n.first : false, last: false });
      }
    }
    // first: whether their first change was a join; last: whether they ended up in.
    const joined = [...net.values()].filter((n) => n.last && n.first).map((n) => n.who);
    const left = [...net.values()].filter((n) => !n.last && !n.first).map((n) => n.who);
    if (!joined.length && !left.length) return "";
    const parts = [
      joined.length ? `${peopleList(joined)} joined` : "",
      left.length ? `${peopleList(left)} left` : "",
    ].filter(Boolean);
    return `<p class="gsn-cm-event">${parts.join(" · ")}</p>`;
  };

  // Messages with the joins and leaves between them (each run on one line), and a divider
  // where the day changes. Nothing older than the loaded pages shows until its page loads,
  // or it would sit above the gap.
  const feedHtml = (lineId: string, all: Message[]) => {
    const frontier = comms.frontier(lineId);
    const msgs = all.filter((m) => m.at > frontier);
    const events = (comms.memberEvents.get(lineId) ?? []).filter((e) => e.log > frontier);
    // A room's own timeline shows its threads: under the message each was started from, or
    // where it was made (Apron room ids are creation times) when there is no such message.
    const room = comms.rooms.get(lineId);
    const ids = new Set(msgs.map((m) => m.id));
    const rooted = new Map<string, Room[]>();
    const loose: Room[] = [];
    for (const t of room && !room.parent ? threadsOf(room) : []) {
      if (t.root && ids.has(t.root)) rooted.set(t.root, [...(rooted.get(t.root) ?? []), t]);
      else if (!t.root || !all.some((m) => m.id === t.root)) loose.push(t);
    }
    const madeAt = (t: Room) => (Number(t.id) > 1e12 ? Number(t.id) : t.latest);
    type Item = { at: number; msg?: Message; event?: MemberEvent; thread?: Room };
    const items: Item[] = [
      ...msgs.map((m) => ({ at: m.at, msg: m })),
      ...events.map((e) => ({ at: e.log, event: e })),
      ...loose.filter((t) => madeAt(t) > frontier).map((t) => ({ at: madeAt(t), thread: t })),
    ].sort((a, b) => a.at - b.at);
    let out = "";
    let day = "";
    let run: MemberEvent[] = [];
    let prev: Message | null = null; // the message just above, while a run can continue
    const flush = () => {
      const line = run.length ? eventsHtml(run) : "";
      if (line) {
        out += line;
        prev = null;
      }
      run = [];
    };
    for (const item of items) {
      const d = new Date(item.at).toDateString();
      if (d !== day) {
        flush();
        day = d;
        prev = null;
        out += `<p class="gsn-cm-day"><span>${esc(dayLabel(item.at))}</span></p>`;
      }
      if (item.event) run.push(item.event);
      else if (item.thread) {
        flush();
        out += `<div class="gsn-cm-threadline">${threadChip(item.thread)}</div>`;
        prev = null;
      } else {
        flush();
        const m = item.msg!;
        const continued =
          !!prev && prev.from.id === m.from.id && !m.replyTo && m.at - prev.at < GROUP_GAP;
        out += message(m, continued);
        prev = m;
        const threads = rooted.get(m.id);
        if (threads) {
          out += `<div class="gsn-cm-threadline">${threads.map(threadChip).join("")}</div>`;
          prev = null;
        }
      }
    }
    flush();
    return out;
  };

  const reactionUsageKey = () =>
    `gsn-chat-reactions:${JSON.stringify([comms.server, comms.me?.id])}`;
  const reactionAvailable = (emoji: string) => {
    const custom = comms.emoji.get(emoji);
    return custom ? !custom.hidden : !emoji.startsWith(":");
  };

  const toggleMessageReaction = (messageId: string, emoji: string) => {
    if (!emoji) return;
    const key = reactionUsageKey();
    comms
      .toggleReaction(messageId, emoji)
      .then((added) => {
        if (!added) return;
        recordReaction(key, emoji);
        schedule();
      })
      .catch(fail);
  };

  const reactionShortcuts = (m: Message, me: string) => {
    const mine = m.reactions.get(me) ?? [];
    const buttons = frequentReactions(reactionUsageKey(), reactionAvailable).map((emoji) => {
      const label = `React with ${comms.emoji.get(emoji)?.alt ?? emoji}`;
      return `<button type="button" data-cm-react="${esc(m.id)}" data-emoji="${esc(emoji)}" aria-pressed="${mine.includes(emoji)}" aria-label="${esc(label)}" data-tip="${esc(label)}">${emojiHtml(emoji)}</button>`;
    });
    return `<div class="gsn-cm-react-shortcuts" role="group" aria-label="Frequent reactions">${buttons.join("")}</div>`;
  };

  // An icon-only item of the opened menu, named by its tooltip (data-tip) and its label.
  const menuIcon = (label: string, name: IconName, attrs: string, key?: string) =>
    `<button type="button" role="menuitem" class="gsn-cm-act-icon" ${attrs} aria-label="${esc(label)}" data-tip="${esc(label)}">${icon(name, key)}</button>`;

  // A message's action bar: the hover toolbar, or opened out into its full menu.
  const actsHtml = (m: Message) => {
    // A private notice is not logged: nothing to react to, reply to or link.
    if (m.notice) return "";
    const me = comms.me?.id ?? "";
    const replyLabel = `Reply to ${userName(m.from.id, m.from.name)}`;
    return ui.moreFor === m.id
      ? `<div class="gsn-cm-acts open" role="menu" aria-label="Message actions">
        ${
          readOnly()
            ? ""
            : `${menuIcon("Add reaction", "addReaction", `data-cm-react-open="${esc(m.id)}" aria-haspopup="dialog"`, `${m.id}-menu`)}
        ${menuIcon("Start thread", "threadFrom", `data-cm-thread-from="${esc(m.id)}"`)}`
        }
        ${menuIcon("Select messages", "selectMessages", `data-cm-pick-from="${esc(m.id)}"`)}
        ${m.text ? menuIcon(ui.copied === `text:${m.id}` ? "Copied" : "Copy text", "copyText", `data-cm-copy="${esc(m.id)}"`) : ""}
        ${menuIcon(ui.copied === `link:${m.id}` ? "Copied" : "Copy link", "copyLink", `data-cm-link="${esc(m.id)}"`)}
        ${
          !readOnly() && me && m.from.id === me && m.text
            ? menuIcon("Edit message", "editMessage", `data-cm-edit="${esc(m.id)}"`)
            : ""
        }
        ${
          // Only the author may delete (the server refuses anyone else, admins too).
          !readOnly() && me && m.from.id === me
            ? ui.confirmDelete === m.id
              ? // The second press deletes.
                `<button type="button" role="menuitem" class="danger confirm" data-cm-delete="${esc(m.id)}" aria-label="Confirm delete?" data-tip="Confirm delete?">Yes</button>`
              : menuIcon("Delete", "trash", `data-cm-delete="${esc(m.id)}"`).replace(
                  'class="gsn-cm-act-icon"',
                  'class="gsn-cm-act-icon danger"',
                )
            : ""
        }
        ${readOnly() ? "" : menuIcon(replyLabel, "replyTo", `data-cm-reply="${esc(m.id)}"`)}
      </div>`
      : readOnly()
        ? `<div class="gsn-cm-acts" role="toolbar" aria-label="Message actions">
        <button type="button" data-cm-more="${esc(m.id)}" aria-label="More actions" aria-haspopup="menu" aria-expanded="false" data-tip="More">${icon("more")}</button>
      </div>`
        : `<div class="gsn-cm-acts" role="toolbar" aria-label="Message actions">
        ${reactionShortcuts(m, me)}
        <button type="button" class="gsn-cm-add-reaction" data-cm-react-open="${esc(m.id)}" aria-haspopup="dialog" aria-label="Add reaction" data-tip="Add reaction">${icon("addReaction", `${m.id}-bar`)}</button>
        <button type="button" class="gsn-cm-act-icon" data-cm-reply="${esc(m.id)}" aria-label="${esc(replyLabel)}" data-tip="${esc(replyLabel)}">${icon("replyTo")}</button>
        <button type="button" class="gsn-cm-act-icon" data-cm-thread-from="${esc(m.id)}" aria-label="Create thread" data-tip="Create thread">${icon("threadFrom")}</button>
        <button type="button" data-cm-more="${esc(m.id)}" aria-label="More actions" aria-haspopup="menu" aria-expanded="false" data-tip="More">${icon("more")}</button>
      </div>`;
  };

  // Swaps one message's action bar in place: re-rendering the whole panel for the menu
  // rebuilt the feed (a flash) and could move the scroll.
  const swapActs = (id: string) => {
    const acts = panel.querySelector(`[data-msg="${CSS.escape(id)}"] > .gsn-cm-acts`);
    const m = comms.findMessage(id);
    if (!acts || !m) return renderPanel();
    // Changed outside a redraw: the next redraw makes this row afresh.
    if (acts.parentElement) rowSource.delete(acts.parentElement);
    acts.outerHTML = actsHtml(m);
  };

  // "(edited)" at the end of an edited message's last line.
  const editedMark = (html: string, m: Message) => {
    if (!m.edited) return html;
    const mark = `<span class="gsn-cm-edited" title="Edited">(edited)</span>`;
    return /<\/p>$/.test(html) ? html.replace(/<\/p>$/, ` ${mark}</p>`) : `${html}${mark}`;
  };

  // Editing one of my messages: the composer takes its text (what it held waits aside), Enter
  // saves, Escape gives the earlier draft back.
  const startEdit = (id: string) => {
    const m = comms.findMessage(id);
    if (!m || m.from.id !== comms.me?.id || !m.text) return;
    if (!ui.editing) ui.stash = { draft: ui.draft, replyTo: ui.replyTo };
    ui.editing = id;
    ui.draft = m.text;
    ui.replyTo = "";
    ui.sendError = "";
    resetHistory();
    render();
    focusComposer();
  };
  const endEdit = () => {
    if (!ui.editing) return;
    ui.editing = "";
    ui.draft = ui.stash?.draft ?? "";
    ui.replyTo = ui.stash?.replyTo ?? "";
    ui.stash = null;
    ui.sendError = "";
    resetHistory();
  };

  // `continued`: the same person spoke just before, so only the text shows (one header and
  // avatar per run); its time shows in the gutter on hover.
  const message = (m: Message, continued = false) => {
    // A private notice: a box across the feed, labelled as the server's word to me alone.
    if (m.notice)
      return `
    <article class="gsn-cm-msg notice" data-msg="${esc(m.id)}">
      <header><b>System message to you</b><span class="gsn-cm-notice-end"><time datetime="${new Date(m.at).toISOString()}">${esc(clock(m.at))}</time><button type="button" class="gsn-cm-notice-dismiss" data-cm-notice-dismiss="${esc(m.id)}" aria-label="Dismiss system message" title="Dismiss">${icon("close")}</button></span></header>
      ${m.text ? textHtml(m.text) : ""}
      <footer class="gsn-cm-notice-foot">${icon("eye")}<span>Only you can see this</span><span aria-hidden="true">·</span><button type="button" data-cm-notice-dismiss="${esc(m.id)}">Dismiss message</button></footer>
    </article>`;
    const me = comms.me?.id ?? "";
    const counts = new Map<string, number>();
    for (const set of m.reactions.values())
      for (const e of set) counts.set(e, (counts.get(e) ?? 0) + 1);
    const mine = m.reactions.get(me) ?? [];
    const target = m.replyTo ? comms.findMessage(m.replyTo) : undefined;
    const name = userName(m.from.id, m.from.name);
    return `
    <article class="gsn-cm-msg${continued ? " cont" : ""}${m.notice ? " notice" : ""}${mentionsMe(m.text) ? " mentions-me" : ""}${ui.editing === m.id ? " editing" : ""}" data-msg="${esc(m.id)}">
      ${
        continued
          ? `<time class="gsn-cm-gutter" datetime="${new Date(m.at).toISOString()}">${esc(clock(m.at).replace(/\s?[AP]M$/i, ""))}</time>`
          : avatarHtml({ id: m.from.id, name, avatar: comms.users.get(m.from.id)?.avatar })
      }
      <div class="gsn-cm-msg-main">
        ${
          target
            ? // Clicked, it goes to the message replied to, as a message link does (data-cm-goto);
              // a link in its text is nearer the click and goes where it points.
              `<p class="gsn-cm-quote" data-cm-goto="${esc(target.room)}" data-id="${esc(target.id)}" title="Go to the message">${avatarHtml({ id: target.from.id, name: userName(target.from.id, target.from.name), avatar: comms.users.get(target.from.id)?.avatar }, "sm")}<b>${esc(userName(target.from.id, target.from.name))}</b><span class="gsn-cm-quote-text">${quoteHtml(target.text) || quoteEmbedHtml(target)}</span></p>`
            : ""
        }
        ${
          continued
            ? ""
            : `<header><b>${esc(name)}</b>${rolesHtml(m.from.id)}${name !== m.from.id && m.from.id && !m.from.id.startsWith("~") ? `<span class="gsn-cm-handle">@${esc(m.from.id)}</span>` : ""}<time datetime="${new Date(m.at).toISOString()}">${esc(clock(m.at))}</time></header>`
        }
        ${m.text ? textHtml(m.text, m) : ""}
        ${embedsHtml(m)}
        ${
          counts.size
            ? `<p class="gsn-cm-reacts">${[...counts]
                .map(
                  ([e, n]) =>
                    `<button type="button" class="${mine.includes(e) ? "on" : ""}" data-cm-react="${esc(m.id)}" data-emoji="${esc(e)}" aria-pressed="${mine.includes(e)}"${readOnly() ? ' aria-disabled="true"' : ""} aria-label="${esc(comms.emoji.get(e)?.alt ?? e)} ${n}"><span class="gsn-cm-e">${emojiHtml(e)}</span>${n}</button>`,
                )
                .join(
                  "",
                )}${readOnly() ? "" : `<button type="button" class="gsn-cm-react-add" data-cm-react-open="${esc(m.id)}" aria-haspopup="dialog" aria-label="Add reaction" title="Add reaction">${icon("addReaction", `${m.id}-reacts`)}</button>`}</p>`
            : ""
        }
      </div>
      ${actsHtml(m)}
    </article>`;
  };

  const pickerHtml = () => {
    if (!ui.picker) return "";
    const q = ui.pickerQuery.trim().toLowerCase();
    const list = notes
      ? Object.entries(notes)
          .filter(([slug, e]) => !q || e.title.toLowerCase().includes(q) || slug.includes(q))
          .slice(0, 8)
      : [];
    return `<div class="gsn-cm-picker" role="dialog" aria-label="Link a note">
      <input type="search" data-cm-picker-q placeholder="Find a note…" aria-label="Find a note" value="${esc(ui.pickerQuery)}" />
      <ul>${
        list.length
          ? list
              .map(
                ([slug, e]) =>
                  `<li><button type="button" data-cm-pick="${esc(slug)}">${icon("doc")}<span>${esc(e.title)}</span><small>${esc(slug)}</small></button></li>`,
              )
              .join("")
          : `<li class="gsn-cm-quiet">${notes ? "No notes match." : "Loading notes…"}</li>`
      }</ul>
    </div>`;
  };

  const body = (room: Room) => {
    const line = comms.rooms.get(ui.timeline) ?? room;
    const msgs = comms.messages.get(line.id);
    const lineName = line === room ? room.title : line.title;
    // An edit ends when its message is gone or another timeline is in view.
    if (ui.editing && comms.findMessage(ui.editing)?.room !== line.id) endEdit();
    const reply = ui.replyTo ? comms.findMessage(ui.replyTo) : undefined;
    const disabled = comms.status !== "connected";
    return `<div class="gsn-cm-body gsn-cm-feed${msgs && comms.loadingOlder.has(line.id) ? " loading-older" : ""}" aria-live="polite" aria-busy="${msgs ? comms.loadingOlder.has(line.id) : true}">${
      !msgs
        ? comms.sealed.has(line.id)
          ? sealedHtml("room")
          : `<p class="gsn-cm-quiet">${comms.status === "connected" ? "Loading…" : "Waiting for the connection…"}</p>`
        : msgs.length
          ? `<p class="gsn-cm-older${comms.loadingOlder.has(line.id) ? " loading" : ""}" aria-live="polite">${
              comms.loadingOlder.has(line.id)
                ? "Loading earlier messages…"
                : comms.hasOlder(line.id)
                  ? ""
                  : `The beginning of <em>${wordsHtml(lineName)}</em>.`
            }</p>${feedHtml(line.id, msgs)}`
          : `<p class="gsn-cm-quiet">No transmissions in <em>${wordsHtml(lineName)}</em> yet.${readOnly() ? "" : " Start one below."}</p>`
    }</div>
    ${presentBar()}
    ${ui.select ? selectBar(ui.select) : readOnly() ? readOnlyBar() : composerHtml(lineName, reply, disabled)}`;
  };

  // ---- back to the present ----
  // Scrolled well back from the latest message: a button over the foot of the feed takes the
  // reader back down. It is drawn with each render and toggled in place on scroll.
  const AWAY_SCREENS = 2; // feed heights from the latest message
  const presentBar = () =>
    `<div class="gsn-cm-present${ui.away ? " shown" : ""}"${ui.away ? "" : " inert"}><div class="gsn-cm-present-bar"><button type="button" data-cm="present">Jump to present</button></div></div>`;
  const syncAway = (feed: HTMLElement) => {
    const away =
      feed.clientHeight > 0 &&
      feed.scrollHeight - feed.scrollTop - feed.clientHeight > feed.clientHeight * AWAY_SCREENS;
    if (away === ui.away) return;
    ui.away = away;
    const bar = panel.querySelector<HTMLElement>(".gsn-cm-present");
    if (!bar) return;
    // Hidden with focus inside: the focus goes to the composer rather than the page.
    if (!away && bar.contains(document.activeElement)) editor()?.focus({ preventScroll: true });
    bar.classList.toggle("shown", away);
    bar.toggleAttribute("inert", !away);
  };
  // Glides a feed to `top`: from far off (over three screens) it cuts to a screen and a half
  // short of it, from the side it comes from, as Discord does, then glides the rest. Called
  // again mid-glide it retargets the glide, never cutting it short.
  const glideTo = (feed: HTMLElement, top: number) => {
    const to = Math.max(0, Math.min(top, feed.scrollHeight - feed.clientHeight));
    const gap = to - feed.scrollTop;
    if (Math.abs(gap) < 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      feed.scrollTop = to;
      return;
    }
    if (Math.abs(gap) > feed.clientHeight * 3)
      feed.scrollTop = to - Math.sign(gap) * feed.clientHeight * 1.5;
    feed.scrollTo({ top: to, behavior: "smooth" });
  };
  // To the end, the latest message last.
  const glideToEnd = (feed: HTMLElement) => glideTo(feed, feed.scrollHeight);
  // Ends jumpToPresent's following of the end, when something else takes the scroll.
  let stopFollowingEnd: (() => void) | null = null;
  const jumpToPresent = () => {
    const feed = panel.querySelector<HTMLElement>(".gsn-cm-feed");
    if (!feed) return;
    glideToEnd(feed);
    // The feed can change under the glide (a phone's keyboard, images loading): follow the end
    // for a moment, unless the reader takes the scroll back. Following glides too: the cut's
    // own scrollend arrives mid-glide, and an instant scroll there skipped the glide.
    const until = performance.now() + 1500;
    const viewport = window.visualViewport;
    let done = false;
    const stop = () => {
      done = true;
      if (stopFollowingEnd === stop) stopFollowingEnd = null;
      feed.removeEventListener("scrollend", follow);
      feed.removeEventListener("touchstart", stop);
      feed.removeEventListener("wheel", stop);
      feed.removeEventListener("pointerdown", stop);
      viewport?.removeEventListener("resize", follow);
    };
    stopFollowingEnd?.();
    stopFollowingEnd = stop;
    const follow = () => {
      if (done || !feed.isConnected || performance.now() > until) return stop();
      if (feed.scrollHeight - feed.clientHeight - feed.scrollTop > 2) glideToEnd(feed);
    };
    feed.addEventListener("scrollend", follow);
    feed.addEventListener("touchstart", stop, { passive: true });
    feed.addEventListener("wheel", stop, { passive: true });
    // A press in the feed (a reply's quote, a message link, the scrollbar) takes it back too.
    feed.addEventListener("pointerdown", stop, { passive: true });
    viewport?.addEventListener("resize", follow);
    // A last look once it should have settled, then let go.
    setTimeout(() => {
      if (!done && feed.isConnected && feed.scrollHeight - feed.clientHeight - feed.scrollTop > 2)
        glideToEnd(feed);
      stop();
    }, 1500);
  };

  // ---- selecting messages ----
  // Shift+click on a message picks it and puts a bar in the composer's place; then a click
  // picks or drops one, and Shift+click fills from the last one picked. The rows' markup stays
  // the same: checkboxes are put into the rows in place (syncSelection), so entering and
  // leaving rebuilds nothing in the feed.

  // The row a press on the feed may pick: not a private notice, which is not a message.
  const pickRow = (target: EventTarget | null) => {
    const row = (target as Element | null)?.closest?.<HTMLElement>(
      ".gsn-cm-feed > .gsn-cm-msg:not(.notice)",
    );
    return row && panel.contains(row) ? row : null;
  };
  // The row a click picks: any while selecting; before that, one clicked with Shift on a part
  // that does nothing of its own.
  const OWN_CLICK =
    "a, button, input, textarea, select, label, summary, video, audio, iframe, .gsn-cm-term-screen";
  const picks = (e: MouseEvent) => {
    const row = pickRow(e.target);
    if (!row || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey) return null;
    return ui.select || (e.shiftKey && !(e.target as Element).closest(OWN_CLICK)) ? row : null;
  };
  const pickOrder = () =>
    [...panel.querySelectorAll<HTMLElement>(".gsn-cm-feed > .gsn-cm-msg:not(.notice)")].map(
      (row) => row.dataset.msg ?? "",
    );
  // The picked messages as the feed shows them, oldest first.
  const pickedMessages = (sel: Selection) =>
    pickOrder().flatMap((id) => {
      const m = sel.ids.has(id) ? comms.findMessage(id) : undefined;
      return m ? [m] : [];
    });

  const selectBar = (sel: Selection) => {
    const n = sel.ids.size;
    const span = spanOf(pickOrder(), sel.ids).length;
    const room = comms.rooms.get(ui.room);
    const line = lineRoom();
    const write = !readOnly() && comms.status === "connected";
    // The server takes a move only from a message's author.
    const others = [...sel.ids].some((id) => comms.findMessage(id)?.from.id !== comms.me?.id);
    const off = others ? ' aria-disabled="true" title="You can only move your own messages"' : "";
    const targets = room ? threadsOf(room).filter((t) => t.id !== line?.id) : [];
    const back = room && line && line.id !== room.id ? room : undefined;
    const target = (r: Room, ic: IconName, label: string) =>
      `<button type="button" role="menuitem" data-cm="sel-move" data-room="${esc(r.id)}" title="${esc(label)}">${icon(ic)}<span>${wordsHtml(label)}</span></button>`;
    const move = `<span class="gsn-cm-sel-pop">
        <button type="button" class="gsn-cm-set-btn" data-cm="sel-menu" aria-haspopup="menu" aria-expanded="${sel.menu}"${off}>Move to thread${icon("chevron")}</button>
        ${
          sel.menu && !others
            ? `<div class="gsn-cm-sel-menu" role="menu" aria-label="Move to thread">${back ? target(back, "hash", `Back to ${back.title}`) : ""}${targets.map((t) => target(t, "thread", t.title)).join("")}</div>`
            : ""
        }
      </span>`;
    return `<div class="gsn-cm-selbar" role="toolbar" aria-label="Selected messages" tabindex="-1">
      <p class="gsn-cm-sel-info"><b role="status">${n} message${n === 1 ? "" : "s"} selected</b>${
        span > n && !sel.moving
          ? `<button type="button" data-cm="sel-between">Select between</button>`
          : ""
      }${sel.error ? `<span class="gsn-cm-sel-error" role="alert">${esc(sel.error)}</span>` : ""}</p>
      <div class="gsn-cm-sel-acts">${
        sel.moving
          ? `<span class="gsn-cm-sel-moving" role="status">Moving ${sel.moving} message${sel.moving === 1 ? "" : "s"}…</span>`
          : `<button type="button" class="gsn-cm-set-btn quiet" data-cm="sel-cancel">Cancel</button>
        <button type="button" class="gsn-cm-set-btn" data-cm="sel-copy">${sel.copied ? "Copied" : "Copy to clipboard"}</button>
        ${write && (targets.length || back) ? move : ""}
        ${write && room ? `<button type="button" class="gsn-cm-set-btn primary" data-cm="sel-new"${off}>New thread</button>` : ""}`
      }</div>
    </div>`;
  };

  // What in the bar or the checkboxes has the focus, as a selector to find it by after a redraw.
  const selectFocus = () => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || !panel.contains(el)) return "";
    if (el.dataset.cmCheck) return `[data-cm-check="${CSS.escape(el.dataset.cmCheck)}"]`;
    if (!el.closest(".gsn-cm-selbar")) return "";
    const to = el.dataset.room ? `[data-room="${CSS.escape(el.dataset.room)}"]` : "";
    return el.dataset.cm ? `.gsn-cm-selbar [data-cm="${el.dataset.cm}"]${to}` : ".gsn-cm-selbar";
  };
  const restoreSelectFocus = (selector: string) => {
    if (!selector || !ui.select) return;
    const el =
      panel.querySelector<HTMLElement>(selector) ??
      panel.querySelector<HTMLElement>(".gsn-cm-selbar");
    el?.focus({ preventScroll: true });
  };

  // Puts the checkboxes and the picked mark on the feed's rows, or takes them off.
  const syncSelection = () => {
    const feed = panel.querySelector<HTMLElement>(".gsn-cm-feed");
    if (!feed) return;
    const sel = ui.select;
    // The checkboxes are not news to read out.
    feed.setAttribute("aria-live", sel ? "off" : "polite");
    feed.classList.toggle("selecting", !!sel);
    for (const row of feed.querySelectorAll<HTMLElement>(":scope > .gsn-cm-msg:not(.notice)")) {
      const id = row.dataset.msg ?? "";
      const on = !!sel?.ids.has(id);
      let box = row.querySelector<HTMLElement>(":scope > .gsn-cm-check");
      row.classList.toggle("picked", on);
      if (!sel) {
        box?.remove();
        continue;
      }
      if (!box) {
        const m = comms.findMessage(id);
        box = document.createElement("button");
        box.className = "gsn-cm-check";
        box.setAttribute("type", "button");
        box.setAttribute("role", "checkbox");
        box.dataset.cmCheck = id;
        box.setAttribute(
          "aria-label",
          m ? `Message from ${userName(m.from.id, m.from.name)}, ${clock(m.at)}` : "Message",
        );
        box.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>`;
        row.prepend(box);
      }
      box.setAttribute("aria-checked", String(on));
    }
  };

  // After a pick or a change in the bar: the rows and the bar alone.
  const redrawSelection = () => {
    const bar = panel.querySelector(".gsn-cm-selbar");
    if (!ui.select || !bar) return renderPanel();
    const focus = selectFocus();
    bar.outerHTML = selectBar(ui.select);
    syncSelection();
    restoreSelectFocus(focus);
  };

  const startSelect = (id: string) => {
    ui.select = { ids: new Set([id]), last: id, menu: false, moving: 0, copied: false, error: "" };
    ui.moreFor = "";
    ui.picker = false;
    closeEmoji();
    window.getSelection()?.removeAllRanges();
    renderPanel();
    restoreSelectFocus(".gsn-cm-selbar");
  };
  const endSelect = () => {
    if (!ui.select) return;
    ui.select = null;
    renderPanel();
    if (!coarse()) focusComposer();
  };

  const pick = (id: string, range: boolean) => {
    const sel = ui.select;
    if (!sel) return startSelect(id);
    if (sel.moving) return;
    sel.menu = false;
    sel.error = "";
    if (sel.ids.has(id)) {
      sel.ids.delete(id);
      if (!sel.ids.size) return endSelect();
      if (sel.last === id) sel.last = [...sel.ids][sel.ids.size - 1];
    } else {
      for (const x of range ? rangeBetween(pickOrder(), sel.last, id) : [id]) sel.ids.add(x);
      sel.last = id;
    }
    redrawSelection();
  };

  // Another timeline ends a selection; messages deleted or moved away since leave it.
  const settleSelect = (sameLine: boolean) => {
    const sel = ui.select;
    if (!sel) return;
    if (!sameLine || ui.view !== "chat") {
      ui.select = null;
      return;
    }
    const msgs = comms.messages.get(ui.timeline);
    // Reconnecting: the timeline is on its way back.
    if (!msgs || sel.moving) return;
    const here = new Set(msgs.map((m) => m.id));
    for (const id of sel.ids) if (!here.has(id)) sel.ids.delete(id);
    if (!sel.ids.size) ui.select = null;
    else if (!sel.ids.has(sel.last)) sel.last = [...sel.ids][sel.ids.size - 1];
  };

  const copySelection = (sel: Selection) => {
    const text = transcript(pickedMessages(sel), {
      order: pickOrder(),
      nameOf: (m) => userName(m.from.id, m.from.name),
      find: (id) => comms.findMessage(id),
      gap: GROUP_GAP,
    });
    void writeClipboard(text)
      .then(() => {
        sel.copied = true;
        sel.error = "";
        if (ui.select === sel) redrawSelection();
        window.setTimeout(() => {
          sel.copied = false;
          if (ui.select === sel) redrawSelection();
        }, 1500);
      })
      .catch(() => {
        sel.error = "Could not copy to the clipboard.";
        if (ui.select === sel) redrawSelection();
      });
  };

  // Moves the picked messages, a save each. Those the server refuses stay picked. Returns
  // whether all of them moved.
  const moveSelection = async (sel: Selection, ids: string[], roomId: string) => {
    sel.moving = ids.length;
    sel.menu = false;
    sel.error = "";
    if (ui.select === sel) redrawSelection();
    const results = await Promise.allSettled(ids.map((id) => comms.moveMessage(id, roomId)));
    const failed = ids.filter((_, i) => results[i].status === "rejected");
    sel.moving = 0;
    if (failed.length) {
      const first = results.find((r): r is PromiseRejectedResult => r.status === "rejected");
      const why = (first?.reason as Error | undefined)?.message;
      sel.ids = new Set(failed);
      sel.last = failed[failed.length - 1];
      sel.error = `${failed.length} of ${ids.length} couldn’t be moved${why ? `: ${why}` : "."}`;
      if (ui.select === sel) render();
    } else if (ui.select === sel) endSelect();
    return !failed.length;
  };

  // "New thread": asks for its title, makes it, then moves the picked messages into it.
  const openSelectThread = (sel: Selection) => {
    const room = comms.rooms.get(ui.room);
    const picked = pickedMessages(sel);
    if (!room || !picked.length) return;
    const server = comms.server;
    const n = picked.length;
    modal(
      "New thread",
      `<form class="gsn-cm-edit-room">
      <p>${n === 1 ? "1 message moves" : `${n} messages move`} into a new thread in <b>${esc(room.title)}</b>.</p>
      <label><span>Title</span><input type="text" name="title" required maxlength="${TITLE_MAX}" value="${esc(threadTitle(picked[0].text))}" /></label>
      <p class="gsn-cm-error" role="alert" hidden></p>
      <div class="gsn-cm-set-actions"><button type="submit" class="gsn-cm-set-btn primary">Create thread</button><button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button></div>
    </form>`,
      (dlg) => {
        dlg.setAttribute("aria-label", "New thread");
        const form = dlg.querySelector("form")!;
        const input = form.querySelector("input")!;
        input.focus();
        input.select();
        form.addEventListener("submit", async (event) => {
          event.preventDefault();
          const title = input.value.trim();
          if (!title) return;
          const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
          const error = form.querySelector<HTMLElement>('[role="alert"]')!;
          submit.disabled = true;
          error.hidden = true;
          let id = "";
          try {
            if (comms.server !== server || ui.select !== sel)
              throw new Error("The selection changed.");
            id = await comms.createRoom(title, room.id);
          } catch (err) {
            error.textContent = (err as Error).message;
            error.hidden = false;
            submit.disabled = false;
            return;
          }
          dlg.close();
          // Made, the thread takes its messages even if the selection was let go meanwhile.
          const line = ui.timeline;
          const moved = await moveSelection(
            sel,
            picked.map((m) => m.id),
            id,
          );
          if (!moved || comms.server !== server || ui.timeline !== line || ui.view !== "chat")
            return;
          if (comms.rooms.has(id)) openTimeline(id);
          else {
            pendingRoom = id;
            schedule();
          }
        });
      },
    );
  };

  // Escape closes the move menu, then the selection. On the document: a redraw or a click on
  // the feed can leave the focus on the page itself, where Escape would leave Chat.
  const onSelectKey = (e: KeyboardEvent) => {
    const sel = ui.select;
    if (e.key !== "Escape" || !sel || ui.roomMenu || pop) return;
    if (document.querySelector("dialog[open], .search-container.active")) return;
    if ((e.target as Element | null)?.closest?.("input, textarea, .gsn-cm-aside")) return;
    e.preventDefault();
    e.stopPropagation();
    if (sel.menu) {
      sel.menu = false;
      redrawSelection();
      panel.querySelector<HTMLElement>('[data-cm="sel-menu"]')?.focus({ preventScroll: true });
    } else if (!sel.moving) endSelect();
  };

  // Shift+press would stretch the page's text selection to the message.
  const onSelectDown = (e: MouseEvent) => {
    if (e.shiftKey && picks(e)) e.preventDefault();
    // Jump to present takes no focus: a press leaves the keyboard as it was.
    if ((e.target as Element).closest?.('[data-cm="present"]')) e.preventDefault();
  };

  // A guest on a server where guests only read: a bar in place of the composer.
  const readOnly = () => comms.status === "connected" && !comms.canWrite;
  const readOnlyBar = () =>
    `<div class="gsn-cm-readonly" role="note">
      <p>${comms.signedInWith === "guest" ? "You’re reading as a guest. Sign in to post, react, join rooms, and start threads." : "This account can only read here."}</p>
      <button type="button" class="gsn-cm-set-btn primary" data-cm="signin">Sign in</button>
    </div>`;

  // Composer text starting with one "/" is a command when the server takes them (§4.1);
  // "//" posts a message that starts with "/".
  const isCommand = (text: string) => comms.commands && /^\/(?!\/)/.test(text.trimStart());

  // Marks the composer as holding a command (its tag and Run button) as the draft changes.
  const syncCommand = () => {
    const form = panel.querySelector<HTMLElement>(".gsn-cm-composer");
    if (!form) return;
    const on = isCommand(ui.draft);
    if (form.classList.contains("command") === on) return;
    form.classList.toggle("command", on);
    const send = form.querySelector<HTMLElement>(".gsn-cm-send");
    send?.setAttribute("aria-label", on ? "Run command" : "Transmit");
    send?.setAttribute("title", on ? "Run command" : "Transmit");
  };

  // Whether a message's text names me ("@my_id"), for its highlight.
  const mentionsMe = (text: string) => {
    const id = comms.me?.id;
    return !!id && text.includes(`@${id}`) && [...text.matchAll(MENTION)].some((m) => m[1] === id);
  };

  // ---- mentions: "@" in the composer offers the people here ----
  // Typing "@" (at the start or after a space) and part of a name or ID lists who it may
  // be: the timeline's members first, then everyone else this client knows. Tab or Enter
  // (or a click) writes "@user_id", which the editor and messages show as the person.
  let mention: { start: number; end: number; items: User[]; index: number } | null = null;
  // Escape on a mention leaves it alone until the "@" it started at is gone.
  let mentionDismissed = -1;
  const MENTION_MAX = 8;
  let emojiSuggestion: {
    start: number;
    end: number;
    query: string;
    items: EmojiSuggestion[];
    index: number;
  } | null = null;
  let emojiDismissed = -1;
  let emojiLookup: { query: string; items: EmojiSuggestion[] } | undefined;
  let renderedSuggestionHtml = "";
  const defaultEmojiSuggestions = [
    { value: "👍", shortcode: "thumbsup", terms: ["+1", "thumbs_up"] },
    { value: "😂", shortcode: "joy", terms: ["laugh"] },
    { value: "🎉", shortcode: "tada", terms: ["party"] },
  ];

  const mentionCandidates = (query: string): User[] => {
    const q = query.toLowerCase();
    const here = comms.rooms.get(ui.timeline);
    const parent = here?.parent ? comms.rooms.get(here.parent) : undefined;
    const members = new Set([...(here?.members ?? []), ...(parent?.members ?? [])]);
    const ranked: { u: User; rank: number }[] = [];
    for (const u of comms.users.values()) {
      if (!u.id || u.id.startsWith("~")) continue;
      const name = u.name.toLowerCase();
      const id = u.id.toLowerCase();
      const match =
        !q || name.startsWith(q) || id.startsWith(q)
          ? 0
          : name.includes(q) || id.includes(q)
            ? 1
            : -1;
      if (match < 0) continue;
      ranked.push({
        u,
        rank: match * 4 + (members.has(u.id) ? 0 : 2) + (u.id === comms.me?.id ? 1 : 0),
      });
    }
    return ranked
      .sort((a, b) => a.rank - b.rank || a.u.name.localeCompare(b.u.name))
      .slice(0, MENTION_MAX)
      .map((r) => r.u);
  };

  // The mention being typed at the caret, if any.
  const findMention = (): typeof mention => {
    const box = editor();
    if (!box || readOnly() || document.activeElement !== box) return null;
    const sel = selectionIn(box);
    if (!sel || sel.start !== sel.end) return null;
    const m = /(?:^|[^A-Za-z0-9])@([A-Za-z0-9_.+@:-]{0,64})$/.exec(ui.draft.slice(0, sel.end));
    if (!m) {
      mentionDismissed = -1;
      return null;
    }
    const start = sel.end - m[1].length - 1;
    if (start === mentionDismissed) return null;
    const items = mentionCandidates(m[1]);
    if (!items.length) return null;
    const keep =
      mention && mention.start === start
        ? items.findIndex((u) => u.id === mention!.items[mention!.index]?.id)
        : -1;
    return { start, end: sel.end, items, index: Math.max(0, keep) };
  };

  const mentionHtml = () =>
    mention
      ? `<ul class="gsn-cm-mentions" id="gsn-cm-mentions" data-cm-suggestions role="listbox" aria-label="Mention someone">${mention.items
          .map(
            (u, i) =>
              `<li role="option" id="gsn-cm-mention-${i}" aria-selected="${i === mention!.index}" data-cm-mention="${esc(u.id)}">${avatarHtml(u)}<b>${esc(u.name)}</b><small>@${esc(u.id)}</small>${i === mention!.index ? `<kbd>Tab</kbd>` : ""}</li>`,
          )
          .join("")}</ul>`
      : "";

  const findEmojiSuggestion = (): typeof emojiSuggestion => {
    const box = editor();
    if (!box || document.activeElement !== box || (!ui.editing && isCommand(ui.draft))) return null;
    const selection = selectionIn(box);
    const match =
      selection && selection.start === selection.end ? emojiQueryAt(ui.draft, selection.end) : null;
    if (!match) {
      emojiDismissed = -1;
      return null;
    }
    if (match.start === emojiDismissed) return null;
    if (emojiLookup?.query !== match.query) {
      const lookup = { query: match.query, items: [] as EmojiSuggestion[] };
      emojiLookup = lookup;
      if (match.query) {
        void searchStandardEmoji(match.query)
          .then((items) => {
            if (emojiLookup !== lookup) return;
            lookup.items = items;
            updateSuggestions();
          })
          .catch(() => {});
      }
    }
    const custom = [...comms.emoji].flatMap(([value, emoji]) =>
      emoji.hidden
        ? []
        : [{ value, shortcode: value.slice(1, -1), terms: [...emoji.tags, emoji.alt ?? ""] }],
    );
    const items = rankEmojiSuggestions(match.query, [
      ...custom,
      ...emojiLookup.items,
      ...defaultEmojiSuggestions,
    ]);
    if (!items.length) return null;
    const selected =
      emojiSuggestion?.start === match.start &&
      emojiSuggestion.query === match.query &&
      emojiSuggestion.index
        ? emojiSuggestion.items[emojiSuggestion.index]?.value
        : undefined;
    return {
      ...match,
      items,
      index: Math.max(
        0,
        items.findIndex(({ value }) => value === selected),
      ),
    };
  };

  const emojiSuggestionsHtml = () =>
    emojiSuggestion
      ? `<ul class="gsn-cm-mentions gsn-cm-emoji-suggestions" id="gsn-cm-emoji-suggestions" data-cm-suggestions role="listbox" aria-label="Emoji matching :${esc(emojiSuggestion.query)}">${emojiSuggestion.items
          .map(
            ({ value, shortcode }, i) =>
              `<li role="option" id="gsn-cm-emoji-suggestion-${i}" aria-selected="${i === emojiSuggestion!.index}" data-cm-emoji-suggestion="${esc(value)}"><span class="gsn-cm-emoji-suggestion-icon">${emojiHtml(value)}</span><small>:${esc(shortcode)}:</small>${i === emojiSuggestion!.index ? "<kbd>Tab</kbd>" : ""}</li>`,
          )
          .join("")}</ul>`
      : "";

  // Redraws only the list, in place: the editor and its caret stay as they are.
  const drawSuggestions = () => {
    const form = panel.querySelector<HTMLElement>(".gsn-cm-composer");
    const box = editor();
    if (!form) return;
    const old = form.querySelector("[data-cm-suggestions]");
    const html = mentionHtml() || emojiSuggestionsHtml();
    const changed = old ? renderedSuggestionHtml !== html : !!html;
    if (old && !html) old.remove();
    else if (changed) {
      if (old) old.outerHTML = html;
      else form.insertAdjacentHTML("afterbegin", html);
    }
    renderedSuggestionHtml = html;
    if (!mention && !emojiSuggestion) {
      box?.removeAttribute("aria-controls");
      box?.removeAttribute("aria-activedescendant");
      box?.setAttribute("aria-expanded", "false");
      return;
    }
    box?.setAttribute("aria-controls", mention ? "gsn-cm-mentions" : "gsn-cm-emoji-suggestions");
    box?.setAttribute("aria-expanded", "true");
    box?.setAttribute(
      "aria-activedescendant",
      mention
        ? `gsn-cm-mention-${mention.index}`
        : `gsn-cm-emoji-suggestion-${emojiSuggestion!.index}`,
    );
    if (changed)
      form
        .querySelector<HTMLElement>('[data-cm-suggestions] [aria-selected="true"]')
        ?.scrollIntoView({ block: "nearest" });
  };

  const updateSuggestions = () => {
    mention = findMention();
    emojiSuggestion = mention ? null : findEmojiSuggestion();
    drawSuggestions();
  };

  // Writes the chosen "@user_id" in place of what was typed, with a space after it.
  const acceptMention = (id: string) => {
    if (!mention) return;
    const after = ui.draft.slice(mention.end);
    const text = `@${id}${after.startsWith(" ") ? "" : " "}`;
    ui.draft = ui.draft.slice(0, mention.start) + text + after;
    const caret = mention.start + text.length + (after.startsWith(" ") ? 1 : 0);
    mention = null;
    paint(caret);
    remember(caret, false);
  };

  const acceptEmojiSuggestion = (value: string) => {
    if (!emojiSuggestion) return;
    const { start, end } = emojiSuggestion;
    ui.draft = ui.draft.slice(0, start) + value + ui.draft.slice(end);
    emojiSuggestion = null;
    const at = start + value.length;
    paint(at);
    remember(at, false);
  };

  // "alice is typing…", for the timeline in view.
  const typingHtml = () => {
    const names = comms.typingIn(ui.timeline).map((t) => `<b>${esc(userName(t.id, t.name))}</b>`);
    if (!names.length) return "";
    if (names.length > 3) return "Several people are typing…";
    const list =
      names.length === 1
        ? names[0]
        : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
    return `<span class="gsn-cm-typing-dots" aria-hidden="true"><i></i><i></i><i></i></span>${list} ${names.length === 1 ? "is" : "are"} typing…`;
  };
  const renderTyping = () => {
    const el = panel.querySelector<HTMLElement>(".gsn-cm-typing");
    if (!el) return;
    const html = typingHtml();
    if (el.dataset.html === html) return;
    el.dataset.html = html;
    el.innerHTML = html;
  };

  // Announces typing while the draft holds a message (not a command) for the timeline in view.
  const announceTyping = () =>
    comms.typing(ui.timeline, ui.draft.trim() !== "" && !isCommand(ui.draft) && !ui.editing);

  const dismissedLinks = new Set<string>();
  const draftLinks = () => {
    // A link to a message is its pill (msgLinkHtml), not a card: no preview, no embed sent.
    // Taken out before previewLinks, which drops the #m/… that makes it one.
    const urls =
      isCommand(ui.draft) && !ui.editing
        ? []
        : previewLinks(
            ui.draft.replace(/https?:\/\/[^\s\u200b]+/g, (u) => (msgLinkHtml(u) ? "" : u)),
          );
    for (const url of dismissedLinks) if (!urls.includes(url)) dismissedLinks.delete(url);
    return urls.filter((url) => !dismissedLinks.has(url));
  };
  const draftPreviewsHtml = () =>
    draftLinks()
      .map((url) => {
        const e = linkPreviews.get(comms.server, url) ?? {
          id: url,
          kind: "link",
          title: new URL(url).hostname,
          url,
          og: { title: new URL(url).hostname, description: url },
        };
        return `<div class="gsn-cm-draft-link">${linkCardHtml(e, { showImage: false })}<button type="button" class="gsn-cm-att-x" data-cm-link-remove="${esc(url)}" aria-label="Remove link preview for ${esc(e.title)}" title="Remove preview">${icon("close")}</button></div>`;
      })
      .join("");
  const renderDraftPreviews = () => {
    const tray = panel.querySelector<HTMLElement>("[data-cm-link-previews]");
    if (!tray) return;
    const html = draftPreviewsHtml();
    if (tray.innerHTML !== html) tray.innerHTML = html;
  };
  let draftPreviewTimer = 0;

  const composerHtml = (lineName: string, reply: Message | undefined, disabled: boolean) => `
    <form class="gsn-cm-composer${isCommand(ui.draft) && !ui.editing ? " command" : ""}${ui.editing ? " editing" : ""}" data-cm-form="send">
      <p class="gsn-cm-typing" aria-live="polite">${typingHtml()}</p>
      ${
        ui.editing
          ? `<p class="gsn-cm-replying editing">${icon("pen")}Editing message<span class="gsn-cm-hint"><kbd>Esc</kbd> cancel · <kbd>Enter</kbd> save</span><button type="button" data-cm="cancel-edit" aria-label="Cancel editing">${icon("close")}</button></p>`
          : ""
      }
      ${
        reply
          ? `<p class="gsn-cm-replying">${icon("replyTo")}Replying to <b>${esc(userName(reply.from.id, reply.from.name))}</b><button type="button" data-cm="cancel-reply" aria-label="Cancel reply">${icon("close")}</button></p>`
          : ""
      }
      ${ui.sendError ? `<p class="gsn-cm-error" role="alert">${esc(ui.sendError)}</p>` : ""}
      <div class="gsn-cm-attachment-trays">
      <div class="gsn-cm-link-tray" data-cm-link-previews aria-label="Link previews" aria-live="polite">${draftPreviewsHtml()}</div>
      ${
        ui.files.length
          ? `<ul class="gsn-cm-tray" aria-label="Attachments">${ui.files
              .map(
                (a) => `<li class="gsn-cm-att">
              <button type="button" class="gsn-cm-att-x" data-cm-att-remove="${a.key}" aria-label="Remove ${esc(a.name)}" title="Remove">${icon("close")}</button>
              ${
                a.preview
                  ? `<button type="button" class="gsn-cm-att-thumb" data-cm-att-view="${a.key}" aria-label="View ${esc(a.name)}" title="View"><img src="${a.preview}" alt="" /></button>`
                  : `<span class="gsn-cm-att-thumb">${fileIcon(a.name, a.file.type)}</span>`
              }
              ${
                ui.renaming === a.key
                  ? `<input name="att-name" data-cm-att="${a.key}" value="${esc(a.name)}" aria-label="File name" maxlength="120" />`
                  : `<b title="${esc(a.name)}">${esc(a.name)}</b>`
              }
              <span class="gsn-cm-att-meta">${fileSize(a.file.size)}${ui.renaming === a.key ? "" : ` · <button type="button" data-cm-att-rename="${a.key}">${icon("pen")}Rename</button>`}</span>
            </li>`,
              )
              .join("")}</ul>`
          : ""
      }
      <div class="gsn-cm-restore-slot" aria-live="polite">${restoreHtml()}</div>
      </div>
      <div class="gsn-cm-row">
        <button type="button" data-cm="attach" aria-label="Attach files" title="Attach files (or paste an image)">${icon("clip")}</button>
        <input type="file" multiple hidden data-cm-files />
        <span class="gsn-cm-pop gsn-cm-picker-slot">${pickerHtml()}</span>
        <span class="gsn-cm-cmd-tag" aria-hidden="true">Command</span>
        <div class="gsn-cm-editor${ui.draft ? "" : " empty"}" data-cm-editor contenteditable="${disabled ? "false" : "true"}" role="textbox" aria-autocomplete="list" aria-multiline="true" aria-disabled="${disabled}" spellcheck="true" autocapitalize="sentences" enterkeyhint="${coarse() ? "enter" : "send"}" data-placeholder="Compose a message…" aria-label="Message ${esc(lineName)}">${editorInner(ui.draft)}</div>
        <span class="gsn-cm-pop">
          <button type="button" data-cm="emoji" aria-label="Emoji" aria-haspopup="dialog">${icon("smile")}</button>
        </span>
        <button type="submit" class="gsn-cm-send" aria-label="${isCommand(ui.draft) ? "Run command" : "Transmit"}" title="${isCommand(ui.draft) ? "Run command" : "Transmit"}" ${disabled ? "disabled" : ""}>${icon("send")}<span class="gsn-cm-run">Run</span></button>
      </div>
    </form>`;

  // A user's roles (--role on aprond) as small badges beside their name: admin first.
  const ROLE_ORDER = ["admin", "moderator"];
  const rolesHtml = (id: string) => {
    const roles = (id === comms.me?.id ? comms.me.roles : comms.users.get(id)?.roles) ?? [];
    return [...roles]
      .sort(
        (a, b) =>
          (ROLE_ORDER.indexOf(a) + 1 || 99) - (ROLE_ORDER.indexOf(b) + 1 || 99) ||
          a.localeCompare(b),
      )
      .map(
        (r) =>
          `<span class="gsn-cm-role" data-role="${esc(r)}" title="${esc(r)}">${esc(r === "moderator" ? "mod" : r)}</span>`,
      )
      .join("");
  };

  const asideHtml = (room: Room) => {
    const members = [...room.members].map(
      (id) => comms.users.get(id) ?? { id, name: id, status: "" },
    );
    members.sort((a, b) => Number(online(b.status)) - Number(online(a.status)));
    const people = ui.peopleMore ? members : members.slice(0, VISIBLE_PEOPLE);
    // Admins and moderators may remove others (aprond --role); the server checks again.
    const mayKick = comms.canModerate && comms.commands && comms.status === "connected";
    const rest = members.length - VISIBLE_PEOPLE;
    // Participants stay at the top in every view; the section under them follows the view:
    // the chat's linked notes, the forum's figures, an inquiry's figures and linked notes.
    const inquiry = ui.view === "item" ? comms.rooms.get(ui.timeline) : undefined;
    const linked: string[] = [];
    if (ui.view !== "forum")
      for (const m of inquiry && inquiry !== room
        ? (comms.messages.get(inquiry.id) ?? [])
        : roomMessages(room))
        for (const s of slugsIn(m.text)) if (!linked.includes(s)) linked.push(s);
    const facts = (title: string, rows: string[]) => `
      <section class="gsn-cm-linked gsn-cm-facts">
        <header><h3>${title}</h3></header>
        <ul>${rows.map((row) => `<li>${row}</li>`).join("")}</ul>
      </section>`;
    const notesList = linked.length
      ? `<ul class="gsn-cm-notes">${linked.map((s) => `<li><a href="${esc(href(s))}">${icon("doc")}<span>${esc(notes?.[s]?.title ?? s)}</span></a></li>`).join("")}</ul>`
      : `<p class="gsn-cm-quiet">None yet.</p>`;
    let lower: string;
    if (ui.view === "forum") {
      const threads = threadsOf(room);
      const tallies = threads.flatMap((t) => comms.tallies.get(t.id) ?? []);
      lower = facts("This forum", [
        count(threads.length, "inquiry", "inquiries"),
        ...(tallies.length
          ? [
              count(
                tallies.reduce((n, t) => n + t.comments, 0),
                "comment",
                "comments",
                tallies.some((t) => t.more),
              ),
              count(new Set(tallies.flatMap((t) => t.people)).size, "person", "people"),
            ]
          : []),
      ]);
    } else if (inquiry && inquiry !== room) {
      const stat = comms.tallies.get(inquiry.id);
      lower = `${facts("This inquiry", [
        `opened ${agoTime(openedAt(inquiry))}`,
        ...(stat
          ? [
              count(stat.comments, "comment", "comments", stat.more),
              count(stat.people.length, "person", "people"),
            ]
          : []),
      ])}
      <section class="gsn-cm-linked gsn-cm-linked-under">
        <header><h3>Linked notes</h3></header>
        ${notesList}
      </section>`;
    } else
      lower = `
      <section class="gsn-cm-linked">
        <header><h3>Linked notes</h3>
          <button type="button" class="gsn-cm-add" data-cm="picker" aria-label="Link a note" title="Link a note">${icon("plus")}</button></header>
        ${notesList}
      </section>`;
    return `
      <section>
        <header><h3>Participants <span class="gsn-cm-sub">/ ${members.length}</span></h3></header>
        <ul class="gsn-cm-people">${people
          .map(
            (p) =>
              `<li class="${online(p.status) ? "online" : ""}"><button type="button" class="gsn-cm-person" data-cm-profile="${esc(p.id)}" aria-haspopup="dialog" aria-expanded="${profileFor === p.id}" title="View ${esc(p.name)}'s profile">${((st) => `<span class="gsn-cm-dot ${esc(st.dot)}" title="${esc(st.label)}"></span>`)(profileStatus(p.id, p.status))}<span class="gsn-cm-person-name">${esc(p.name)}</span>${p.id === comms.me?.id ? ' <span class="gsn-cm-you">(you)</span>' : ""}</button>${rolesHtml(p.id)}${
                mayKick && p.id !== comms.me?.id
                  ? `<button type="button" class="gsn-cm-kick" data-cm="kick-ask" data-user="${esc(p.id)}" data-room="${esc(room.id)}" aria-label="Remove ${esc(p.name)} from ${esc(room.title)}" title="Remove from ${esc(room.title)}">${icon("close")}</button>`
                  : ""
              }</li>`,
          )
          .join("")}</ul>
        ${rest > 0 ? `<button type="button" class="gsn-cm-more" data-cm="people-more">${ui.peopleMore ? "Fewer" : `+ ${rest} more…`}</button>` : ""}
      </section>${lower}`;
  };

  const emptyRoom: Room = {
    id: "—",
    title: "Chat",
    description: "No rooms yet. Create one with the + beside Rooms.",
    private: false,
    joined: false,
    latest: 0,
    unread: 0,
    members: new Set(),
  };

  // ---- room header: description, "…" menu, local search ----

  // The timeline in view: the room, or the thread open in it.
  const lineRoom = () => comms.rooms.get(ui.timeline) ?? comms.rooms.get(ui.room);

  // A description's first line as plain words, for the header.
  const peekText = (text: string) =>
    (text.split("\n").find((l) => l.trim()) ?? "")
      .replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g, (_, a, b) => b ?? a)
      .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, "$1")
      .replace(/^\s*(#{1,3}|>|[-*+]|\d+[.)])\s+/, "")
      // The markers go; those in an emoji's name are its own.
      .replace(/(:[A-Za-z0-9_+-]+:)|\*\*\*|\*\*|__|~~|\*|_|`/g, (_, emoji) => emoji ?? "")
      .trim();

  // A description (CommonMark by convention), in this site's markdown: lines, quotes,
  // headings, and "- " bullet lists.
  const descHtml = (text: string) => {
    const link: LinkRenderer = ({ wiki, alias, url }) => {
      if (wiki) {
        const slug = resolveNote(wiki);
        return slug
          ? `<a href="${esc(href(slug))}">${esc(alias ?? notes?.[slug]?.title ?? wiki)}</a>`
          : esc(alias ?? wiki);
      }
      return (
        msgLinkHtml(url!) ||
        `<a href="${esc(url!)}" target="_blank" rel="noopener noreferrer">${esc(url!)}</a>`
      );
    };
    let out = "";
    let list = false;
    for (const l of text.replace(/\s+$/, "").split("\n")) {
      const bullet = /^\s*[-*+]\s+(.*)$/.exec(l);
      if (bullet) {
        if (!list) out += "<ul>";
        list = true;
        out += `<li>${mdLine(bullet[1], "view", link)}</li>`;
        continue;
      }
      if (list) out += "</ul>";
      list = false;
      out += `<span class="md-line">${mdLine(l, "view", link) || "<br />"}</span>`;
    }
    return out + (list ? "</ul>" : "");
  };

  // Beside the title: the description's first line, which opens it out.
  const headTools = () => {
    const desc = lineRoom()?.description.trim() ?? "";
    if (!desc) return `<span class="gsn-cm-peek"></span>`;
    return `<button type="button" class="gsn-cm-peek" data-cm="desc" aria-expanded="${ui.descOpen}" aria-controls="gsn-cm-desc" title="${ui.descOpen ? "Hide the description" : "Show the description"}">${wordsHtml(peekText(desc))}</button>
      <button type="button" class="gsn-cm-desc-btn${ui.descOpen ? " on" : ""}" data-cm="desc" aria-expanded="${ui.descOpen}" aria-controls="gsn-cm-desc">${icon("lines")}<span>Description</span></button>`;
  };

  const descBanner = () => {
    const room = lineRoom();
    if (!ui.descOpen || !room?.description.trim()) return "";
    return `<section class="gsn-cm-desc" id="gsn-cm-desc" aria-label="Description of ${esc(room.title)}">
      ${icon("lines")}
      <div class="gsn-cm-desc-body">${descHtml(room.description)}</div>
      <button type="button" class="gsn-cm-desc-x" data-cm="desc" aria-label="Hide the description" title="Hide">${icon("close")}</button>
    </section>`;
  };

  const MUTES: [string, number][] = [
    ["For 15 minutes", 15],
    ["For 1 hour", 60],
    ["For 8 hours", 480],
    ["For 24 hours", 1440],
    ["Until I turn it back on", -1],
  ];

  const muteLabel = (until: number) =>
    until === -1
      ? "Muted"
      : `Muted until ${new Date(until).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}`;

  // The header's "…": search, shortcuts, the room's link, mute, edit, leave.
  const roomMenuHtml = () => {
    const room = lineRoom();
    if (!room) return "";
    const muted = mutedUntil(room.id);
    const parentMuted = !muted && isMuted(room.id);
    const item = (cm: string, ic: IconName, label: string, extra = "", attrs = "") =>
      `<button type="button" role="menuitem" data-cm="${cm}" ${attrs}>${icon(ic)}<span>${label}</span>${extra}</button>`;
    const menu =
      ui.roomMenu === "mute"
        ? `<div class="gsn-cm-room-menu" role="menu" aria-label="Mute ${esc(room.title)}">
          <button type="button" role="menuitem" class="gsn-cm-menu-back" data-cm="room-menu-back">${icon("reply")}<span>Mute ${esc(room.title)}</span></button>
          ${MUTES.map(([label, min]) => `<button type="button" role="menuitem" data-cm="mute" data-min="${min}"><span>${label}</span></button>`).join("")}
        </div>`
        : ui.roomMenu
          ? `<div class="gsn-cm-room-menu" role="menu" aria-label="Room actions">
          ${item("search", "search", "Search local history", `<kbd>Ctrl+F</kbd>`)}
          ${item("shortcuts", "keys", "Keyboard shortcuts", `<kbd>?</kbd>`)}
          ${item("room-link", "link", ui.copied === `room:${room.id}` ? "Copied" : room.parent ? "Copy link to thread" : "Copy link to room")}
          ${
            muted
              ? item(
                  "unmute",
                  "bell",
                  room.parent ? "Unmute thread" : "Unmute room",
                  `<small>${esc(muteLabel(muted))}</small>`,
                )
              : parentMuted
                ? item(
                    "mute-menu",
                    "bellOff",
                    "Mute thread",
                    `<small>Room muted</small>${icon("next")}`,
                    'aria-haspopup="menu"',
                  )
                : item(
                    "mute-menu",
                    "bellOff",
                    room.parent ? "Mute thread" : "Mute room",
                    icon("next"),
                    'aria-haspopup="menu"',
                  )
          }
          ${readOnly() ? "" : item("edit-room", "pen", room.parent ? "Edit thread" : "Edit room")}
          ${
            room.joined
              ? ui.roomMenu === "leave"
                ? item(
                    "leave",
                    "leave",
                    `Leave ${esc(room.title)}?`,
                    `<small>Click again</small>`,
                    'class="danger"',
                  )
                : item(
                    "leave-ask",
                    "leave",
                    room.parent ? "Leave thread" : "Leave room",
                    "",
                    'class="danger"',
                  )
              : ""
          }
        </div>`
          : "";
    return `<span class="gsn-cm-room-more">
      <button type="button" class="gsn-cm-icon-btn${ui.roomMenu ? " on" : ""}" data-cm="room-menu" aria-haspopup="menu" aria-expanded="${!!ui.roomMenu}" aria-label="More room actions" title="More">${icon("more")}</button>
      ${menu}
    </span>`;
  };

  // Local history search: the messages this page has loaded for the timeline in view.
  const searchResults = () => {
    const q = (ui.search ?? "").trim().toLowerCase();
    const msgs = comms.messages.get(ui.timeline) ?? [];
    if (!q)
      return `<p class="gsn-cm-quiet">Searching ${msgs.length} loaded message${msgs.length === 1 ? "" : "s"} on this device.</p>`;
    const found = msgs.filter(
      (m) =>
        m.text.toLowerCase().includes(q) ||
        userName(m.from.id, m.from.name).toLowerCase().includes(q),
    );
    const mark = (text: string) => {
      const flat = text.replace(/\s+/g, " ");
      const i = flat.toLowerCase().indexOf(q);
      if (i < 0) return esc(flat.slice(0, 140));
      const from = Math.max(0, i - 50);
      return `${from ? "…" : ""}${esc(flat.slice(from, i))}<mark>${esc(flat.slice(i, i + q.length))}</mark>${esc(flat.slice(i + q.length, i + q.length + 90))}`;
    };
    const more = comms.hasOlder(ui.timeline)
      ? `<button type="button" class="gsn-cm-more" data-cm="search-older" ${comms.loadingOlder.has(ui.timeline) ? "disabled" : ""}>${comms.loadingOlder.has(ui.timeline) ? "Loading…" : "Search earlier messages too"}</button>`
      : "";
    return `<p class="gsn-cm-search-n">${found.length} result${found.length === 1 ? "" : "s"} in ${msgs.length} loaded messages</p>
      <ul>${found
        .slice(-60)
        .reverse()
        .map(
          (m) =>
            `<li><button type="button" data-cm-found="${esc(m.id)}"><b>${esc(userName(m.from.id, m.from.name))}</b><time>${esc(new Date(m.at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))}</time><span>${mark(m.text)}</span></button></li>`,
        )
        .join("")}</ul>${more}`;
  };

  const searchHtml = () =>
    ui.search === null
      ? ""
      : `<div class="gsn-cm-search" role="search">
      <label>${icon("search")}<input type="search" name="search" placeholder="Search ${esc(lineRoom()?.title ?? "")}…" aria-label="Search local history" value="${esc(ui.search)}" autocomplete="off" /></label>
      <button type="button" class="gsn-cm-desc-x" data-cm="search-close" aria-label="Close search" title="Close (Esc)">${icon("close")}</button>
      <div class="gsn-cm-search-results">${searchResults()}</div>
    </div>`;

  const openSearch = () => {
    ui.roomMenu = "";
    if (ui.search === null) ui.search = "";
    renderPanel();
    const input = panel.querySelector<HTMLInputElement>('.gsn-cm-search input[name="search"]');
    input?.focus();
    input?.select();
  };

  const roomLink = (room: Room) =>
    new URL(`${href("chat")}#r/${encodeURIComponent(room.id)}`, window.location.origin).href;

  // Small modals (keyboard shortcuts, room editing), styled like Preferences.
  const modal = (title: string, html: string, onReady?: (dlg: HTMLDialogElement) => void) => {
    const dlg = document.createElement("dialog");
    dlg.className = "gsn-cm-settings gsn-cm-modal";
    dlg.innerHTML = `<header><h2>${esc(title)}</h2><button type="button" class="gsn-cm-settings-x" data-modal="close" aria-label="Close">${icon("close")}</button></header><div class="gsn-cm-settings-body">${html}</div>`;
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg || (e.target as Element).closest('[data-modal="close"]')) dlg.close();
    });
    dlg.addEventListener("close", () => dlg.remove());
    (document.getElementById("gsn-app") ?? document.body).append(dlg);
    dlg.showModal();
    onReady?.(dlg);
    return dlg;
  };

  const openTimeline = (id: string, closeDrawer = true) => {
    const room = comms.rooms.get(id);
    if (!room) return;
    const roomId = room.parent && comms.rooms.has(room.parent) ? room.parent : room.id;
    if (ui.room !== roomId) ui.forumQuery = "";
    endEdit();
    pendingRoom = "";
    ui.jump = null;
    ui.view = "chat";
    ui.room = roomId;
    collapsedRooms.delete(roomKey(ui.room));
    ui.timeline = id;
    ui.asideOpen = false;
    ui.replyTo = "";
    render();
    if (closeDrawer) {
      opts.closeDrawer?.();
      focusComposer();
    }
  };

  // A room's forum, from the side panel.
  const openForum = (id: string) => {
    const room = comms.rooms.get(id);
    if (!room) return;
    if (ui.room !== id) ui.forumQuery = "";
    endEdit();
    pendingRoom = "";
    ui.jump = null;
    ui.view = "forum";
    ui.room = id;
    collapsedRooms.delete(roomKey(id));
    ui.timeline = id;
    ui.itemReply = "";
    ui.itemEdit = "";
    ui.asideOpen = false;
    ui.replyTo = "";
    ui.search = null;
    ui.roomMenu = "";
    const hash = `#forum/${encodeURIComponent(id)}`;
    if (window.location.hash !== hash) window.history.pushState(window.history.state, "", hash);
    render();
    opts.closeDrawer?.();
  };

  const openRoomView = (view: RoomView) => {
    if (!ui.room || (ui.view === view && ui.timeline === ui.room)) return;
    // From an inquiry's page, the chat is the inquiry's own timeline.
    if (view === "chat" && ui.view === "item" && ui.timeline !== ui.room) {
      window.history.pushState(window.history.state, "", `#r/${encodeURIComponent(ui.timeline)}`);
      return openTimeline(ui.timeline);
    }
    if (
      view === "forum" &&
      ui.view === "chat" &&
      ui.timeline !== ui.room &&
      comms.rooms.has(ui.timeline)
    )
      return openItem(ui.timeline);
    endEdit();
    pendingRoom = "";
    ui.jump = null;
    ui.view = view;
    ui.timeline = ui.room;
    ui.replyTo = "";
    ui.asideOpen = false;
    ui.descOpen = false;
    ui.search = null;
    ui.roomMenu = "";
    const hash = `#${view === "chat" ? "r" : view}/${encodeURIComponent(ui.room)}`;
    if (window.location.hash !== hash) window.history.pushState(window.history.state, "", hash);
    render();
    panel.querySelector<HTMLElement>(`[data-room-view="${view}"]`)?.focus({ preventScroll: true });
  };

  // An inquiry's own page, from the forum.
  const openItem = (id: string) => {
    const t = comms.rooms.get(id);
    if (!t || !t.parent) return openTimeline(id);
    endEdit();
    pendingRoom = "";
    ui.jump = null;
    ui.view = "item";
    ui.room = comms.rooms.has(t.parent) ? t.parent : t.id;
    ui.timeline = id;
    ui.itemReply = "";
    ui.itemEdit = "";
    ui.itemError = "";
    ui.replyTo = "";
    ui.asideOpen = false;
    ui.search = null;
    ui.roomMenu = "";
    const hash = `#item/${encodeURIComponent(id)}`;
    if (window.location.hash !== hash) window.history.pushState(window.history.state, "", hash);
    render();
    panel.querySelector<HTMLElement>(".gsn-cm-forum")?.scrollTo(0, 0);
    opts.closeDrawer?.();
  };

  // ---- submitting an inquiry ----
  // A title, the page it is about, and some words. They are the inquiry's description, the page
  // first, and its opening message, which carries the page's preview and takes the votes; with
  // neither, the title opens it. What was typed is kept, per room, until it is submitted.
  const TEXT_MAX = 2000;
  const submissions = new Map<string, { title: string; link: string; text: string }>();

  const openNewInquiry = (room: Room) => {
    const server = comms.server;
    const key = roomKey(room.id);
    const draft = submissions.get(key) ?? { title: "", link: "", text: "" };
    submissions.set(key, draft);
    modal(
      "Submit an inquiry",
      `<form class="gsn-cm-submit-form" novalidate>
      <label class="gsn-cm-submit-title">
        <span>Title</span><output data-left="title"></output>
        <input type="text" name="title" maxlength="${TITLE_MAX}" autocomplete="off" placeholder="What is the question?" aria-describedby="gsn-cm-submit-error" />
      </label>
      <label>
        <span>Link <em>optional</em></span><output data-link-state aria-live="polite"></output>
        <span class="gsn-cm-submit-link">${icon("link")}<input type="text" name="link" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://" aria-describedby="gsn-cm-submit-error" /></span>
      </label>
      <label>
        <span>Context <em>optional</em></span><output data-left="text"></output>
        <textarea name="text" rows="4" placeholder="What you know, what you tried, what would settle it"></textarea>
        <small>**bold**, *italic*, [[note]] and links work here.</small>
      </label>
      <section class="gsn-cm-submit-preview" aria-label="How it will be listed">
        <h3>In the forum</h3>
        <div data-preview></div>
      </section>
      <p class="gsn-cm-error" id="gsn-cm-submit-error" role="alert" hidden></p>
      <div class="gsn-cm-submit-foot">
        <p><kbd>Ctrl</kbd> + <kbd>Enter</kbd></p>
        <button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button>
        <button type="submit" class="gsn-cm-set-btn primary">Submit</button>
      </div>
    </form>`,
      (dlg) => {
        dlg.classList.add("gsn-cm-submit");
        dlg.setAttribute("aria-label", "Submit an inquiry");
        dlg
          .querySelector("h2")!
          .insertAdjacentHTML("afterbegin", `<small>${esc(room.title)} / Forum</small>`);
        const form = dlg.querySelector("form")!;
        const title = form.querySelector<HTMLInputElement>('[name="title"]')!;
        const link = form.querySelector<HTMLInputElement>('[name="link"]')!;
        const text = form.querySelector<HTMLTextAreaElement>('[name="text"]')!;
        const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
        const error = form.querySelector<HTMLElement>('[role="alert"]')!;
        const linkState = form.querySelector<HTMLElement>("[data-link-state]")!;
        title.value = draft.title;
        link.value = draft.link;
        text.value = draft.text;
        let filled = ""; // the title a link's page gave, which another link may replace
        let reading = 0;
        let timer = 0;

        const url = () => linkUrl(link.value);
        const textMax = () => TEXT_MAX - (url() ? url()!.length + 2 : 0);
        const left = (name: string, n: number, max: number) => {
          const out = form.querySelector<HTMLOutputElement>(`[data-left="${name}"]`)!;
          // Said only once it matters.
          out.textContent = n > max * 0.75 ? String(max - n) : "";
          out.classList.toggle("over", n > max);
        };
        const draw = () => {
          Object.assign(draft, { title: title.value, link: link.value, text: text.value });
          left("title", title.value.length, TITLE_MAX);
          left("text", text.value.trim().length, textMax());
          submit.disabled = !title.value.trim();
          const site =
            url() && new URL(url()!).host !== window.location.host ? linkSite(url()!) : "";
          // As the forum will list it: the title and its small print, no excerpt, no faces.
          const me = comms.me;
          form.querySelector("[data-preview]")!.innerHTML = `
          <p class="gsn-cm-submit-row-title"><b${title.value.trim() ? "" : ' class="empty"'}>${wordsHtml(title.value.trim() || "Your title")}</b>${site ? ` <span>${esc(site)}${icon("out")}</span>` : ""}</p>
          ${me ? `<p class="gsn-cm-submit-row-meta"><span>0 points by <b>${esc(me.name)}</b></span><span>just now</span><span>0 comments</span></p>` : ""}`;
        };
        const say = (message: string, at?: HTMLElement) => {
          error.textContent = message;
          error.hidden = !message;
          for (const field of [title, link, text])
            field.setAttribute("aria-invalid", String(!!message && field === at));
          at?.focus();
        };

        // The page's own title, for a title not yet written.
        const readLink = () => {
          clearTimeout(timer);
          const turn = ++reading;
          const at = url();
          const empty = !title.value.trim() || title.value === filled;
          linkState.textContent = !link.value.trim() ? "" : at ? "" : "Not a web address";
          if (!at || !empty) return;
          timer = window.setTimeout(async () => {
            linkState.textContent = "Reading the page…";
            const named = await linkPreviews.title(server, at).catch(() => "");
            if (turn !== reading || !dlg.open) return;
            linkState.textContent = "";
            // A page that could not be read has its host for a title.
            if (
              !named ||
              named === new URL(at).hostname ||
              (title.value.trim() && title.value !== filled)
            )
              return;
            filled = title.value = named.slice(0, TITLE_MAX);
            linkState.textContent = "Title from the page";
            draw();
          }, 500);
        };
        // An address pasted as the title is the link.
        title.addEventListener("paste", (event) => {
          const pasted = event.clipboardData?.getData("text/plain").trim() ?? "";
          if (link.value || title.value.trim() || !/^https?:\/\/\S+$/.test(pasted)) return;
          event.preventDefault();
          link.value = pasted;
          draw();
          readLink();
        });
        link.addEventListener("input", readLink);
        form.addEventListener("input", () => {
          say("");
          draw();
        });
        form.addEventListener("keydown", (event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            form.requestSubmit();
          }
        });
        dlg.addEventListener("close", () => {
          clearTimeout(timer);
          reading++;
          if (!draft.title.trim() && !draft.link.trim() && !draft.text.trim())
            submissions.delete(key);
        });
        form.addEventListener("submit", async (event) => {
          event.preventDefault();
          if (form.ariaBusy === "true") return;
          const name = title.value.trim();
          const at = url();
          const words = text.value.trim();
          if (!name) return say("It needs a title.", title);
          if (link.value.trim() && !at) return say("That link is not a web address.", link);
          if (words.length > textMax())
            return say(`The context is ${words.length - textMax()} characters too long.`, text);
          const busy = (on: boolean) => {
            form.ariaBusy = String(on);
            submit.disabled = on;
            submit.textContent = on ? "Submitting…" : "Submit";
          };
          busy(true);
          say("");
          try {
            if (comms.server !== server) throw new Error("The active server changed.");
            const description = [at, words].filter(Boolean).join("\n\n");
            const opening = description || name;
            // Read before the inquiry is made, so its opening message follows at once.
            const cards = await Promise.all(
              previewLinks(opening).map((page) => linkPreviews.ready(server, page)),
            );
            if (comms.server !== server) throw new Error("The active server changed.");
            const id = await comms.createRoom(name, room.id, undefined, description);
            // Made: from here nothing is submitted twice, whatever comes of the message.
            Object.assign(draft, { title: "", link: "", text: "" });
            let unsent: Error | undefined;
            await comms
              .send(id, opening, undefined, [], cards)
              .catch((err: Error) => (unsent = err));
            dlg.close();
            if (comms.server !== server || ui.room !== room.id) return;
            // A failed upload is a preview's picture: the message itself went out.
            // Submitted from the forum: its page opens, as a story does; from the chat, its timeline.
            const asItem = ui.view !== "chat";
            const why =
              unsent && !/^Could not upload/.test(unsent.message)
                ? `The inquiry was made, but its first message was not sent: ${unsent.message || "the server refused"}`
                : "";
            if (why && !asItem) {
              if (!ui.draft) ui.draft = opening;
              ui.sendError = why;
            }
            if (comms.rooms.has(id)) {
              if (asItem) openItem(id);
              else openTimeline(id);
            } else {
              pendingRoom = id;
              ui.view = asItem ? "item" : "chat";
            }
            // On its page, the unsent message waits in the comment box under the story.
            if (why && asItem) {
              if (!ui.itemDrafts.get("")) ui.itemDrafts.set("", opening);
              ui.itemReply = "";
              ui.itemError = why;
              renderPanel();
            }
            if (!comms.rooms.has(id)) schedule();
          } catch (err) {
            busy(false);
            say((err as Error).message || "That did not go through.");
          }
        });
        draw();
        readLink();
        title.focus();
      },
    );
  };

  let inquiryDialog: HTMLDialogElement | undefined;
  const openInquiryIndex = (room: Room) => {
    const key = inquiryKey();
    const saved = savedInquiries();
    const title = `Inquiries in ${room.title}`;
    const dlg = modal(
      title,
      '<input class="gsn-cm-inquiry-search" type="search" placeholder="Search inquiries…" aria-label="Search inquiries" /><ul class="gsn-cm-inquiry-index"></ul>',
    );
    dlg.setAttribute("aria-label", title);
    inquiryDialog = dlg;
    const input = dlg.querySelector<HTMLInputElement>("input")!;
    const list = dlg.querySelector("ul")!;
    const grouped = () => groupedInquiries(room, saved);
    const visible = (thread: Room) =>
      thread.title.toLocaleLowerCase().includes(input.value.trim().toLocaleLowerCase());
    let previousHtml = "";
    const draw = () => {
      if (drag.active) return;
      const sections = grouped();
      const html =
        inquiryGroups
          .map((group) =>
            sections[group]
              .filter(visible)
              .map(
                (t) => `<li data-inquiry-row="${esc(t.id)}" data-order-group="${group}">
        <button type="button" class="gsn-cm-inquiry-grip" data-inquiry-grip aria-label="Reorder ${esc(t.title)}" aria-keyshortcuts="ArrowUp ArrowDown" title="Drag to reorder, or use the arrow keys"><svg viewBox="0 0 12 16" aria-hidden="true"><path d="M4 4h.01M8 4h.01M4 8h.01M8 8h.01M4 12h.01M8 12h.01"/></svg></button>
        <button type="button" class="gsn-cm-inquiry-open" data-inquiry="${esc(t.id)}">${wordsHtml(t.title)}</button>
        ${unreadCount(t.unread)}
        <button type="button" class="gsn-cm-inquiry-pin" data-inquiry="${esc(t.id)}" data-inquiry-pin aria-label="Pin ${esc(t.title)}" aria-pressed="${saved.has(`pin:${t.id}`)}" title="${saved.has(`pin:${t.id}`) ? "Unpin from sidebar" : "Pin to sidebar"}">${icon("pin")}</button>
      </li>`,
              )
              .join(""),
          )
          .join("") ||
        `<li class="gsn-cm-quiet">${input.value.trim() ? "No matching inquiries." : "No inquiries yet."}</li>`;
      if (html !== previousHtml) list.innerHTML = previousHtml = html;
    };
    const save = () => {
      try {
        localStorage.setItem(key, JSON.stringify([...saved]));
      } catch {
        // Storage is unavailable: the choice lasts only for this visit.
      }
      renderSide();
    };
    const grip = (id: string) =>
      list.querySelector<HTMLButtonElement>(
        `[data-inquiry-row="${CSS.escape(id)}"] [data-inquiry-grip]`,
      );
    const reorder = (group: OrderGroup, ids: string[]) => {
      const all = grouped()[group].map((t) => t.id);
      const currentIds = new Set(all);
      const moved = ids.filter((id) => currentIds.has(id));
      const visibleIds = new Set(moved);
      let index = 0;
      const ordered = all.map((id) => (visibleIds.has(id) ? moved[index++] : id));
      for (const id of ordered) saved.delete(`${group}:${id}`);
      for (const id of ordered) saved.add(`${group}:${id}`);
      save();
    };
    const drag = wireInquiryDrag(
      list,
      dlg.querySelector<HTMLElement>(".gsn-cm-settings-body")!,
      (group, ids, id, offset) => {
        reorder(group as OrderGroup, ids);
        draw();
        const handle = grip(id);
        handle?.focus({ preventScroll: true });
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
          handle?.parentElement?.animate([{ translate: `0 ${offset}px` }, { translate: "0 0" }], {
            duration: 200,
            easing: "cubic-bezier(.2,.75,.25,1)",
          });
        }
      },
      () => {
        previousHtml = "";
        draw();
      },
    );
    dlg.addEventListener("cancel", (event) => {
      if (drag.cancel()) event.preventDefault();
    });
    let navigating = false;
    const unsubscribe = comms.subscribe(() => {
      if (inquiryKey() !== key) dlg.close();
      else draw();
    });
    input.addEventListener("input", draw);
    list.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      const handle = (event.target as Element).closest("[data-inquiry-grip]");
      const row = handle?.closest<HTMLElement>("[data-inquiry-row]");
      const id = row?.dataset.inquiryRow;
      const group = row?.dataset.orderGroup as OrderGroup | undefined;
      if (!id || !group || drag.active) return;
      event.preventDefault();
      const ids = grouped()
        [group].filter(visible)
        .map((t) => t.id);
      const index = ids.indexOf(id);
      const next = index + (event.key === "ArrowUp" ? -1 : 1);
      if (index < 0 || next < 0 || next >= ids.length) return;
      [ids[index], ids[next]] = [ids[next], ids[index]];
      reorder(group, ids);
      draw();
      grip(id)?.focus();
    });
    list.addEventListener("click", (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>("button[data-inquiry]");
      const id = button?.dataset.inquiry;
      if (!button || !id) return;
      if (!button.hasAttribute("data-inquiry-pin")) {
        navigating = true;
        dlg.close();
        if (ui.view === "chat") openTimeline(id);
        else openItem(id);
        return;
      }
      const entry = `pin:${id}`;
      if (!saved.delete(entry)) saved.add(entry);
      save();
      draw();
      list
        .querySelector<HTMLButtonElement>(`[data-inquiry="${CSS.escape(id)}"][data-inquiry-pin]`)
        ?.focus();
    });
    dlg.addEventListener("close", () => {
      drag.cancel();
      unsubscribe();
      if (inquiryDialog === dlg) inquiryDialog = undefined;
      if (!navigating && inquiryKey() === key) {
        side.querySelector<HTMLElement>('[data-cm="inquiry-index"]')?.focus();
      }
    });
    draw();
    input.focus();
  };

  // An image at full size, over everything: an attachment before sending, or a posted one
  // (opened from its message, which takes focus back on close). A click outside the image,
  // the x, or Esc closes it; a posted image also offers its original in a new tab, and
  // arrows (and the arrow keys) to the room's other posted images, where there are any.
  const viewImage = (src: string, name: string, from?: HTMLElement) => {
    const dlg = document.createElement("dialog");
    dlg.className = "gsn-cm-lightbox";
    dlg.setAttribute("aria-label", name);
    const original = from
      ? `<a class="gsn-cm-lightbox-x gsn-cm-lightbox-open" href="${esc(src)}" target="_blank" rel="noopener noreferrer" aria-label="Open the original in a new tab" title="Open original">${icon("out")}</a>`
      : "";
    dlg.innerHTML = `${original}<button type="button" class="gsn-cm-lightbox-x" data-modal="close" aria-label="Close" title="Close (Esc)">${icon("close")}</button><img src="${esc(src)}" alt="${esc(name)}" referrerpolicy="no-referrer" />`;
    // Fit to the screen (CSS), then: drag the image to move it, scroll to zoom about the
    // pointer, double-click to go back to fit. A press that dragged never closes.
    const img = dlg.querySelector("img")!;
    let scale = 1,
      tx = 0,
      ty = 0,
      dragged = false;
    let grab: { id: number; x: number; y: number; tx: number; ty: number } | null = null;
    const apply = () => {
      img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
      img.classList.toggle("zoomed", scale > 1.001);
    };
    // The image's own box at fit, so a click beside it (not on letterboxing) closes.
    const fit = () => {
      const w = img.naturalWidth,
        h = img.naturalHeight;
      if (!w || !h) return;
      const k = Math.min((innerWidth * 0.8) / w, (innerHeight * 0.7) / h);
      img.style.width = `${Math.round(w * k)}px`;
      img.style.height = `${Math.round(h * k)}px`;
    };
    if (img.complete) fit();
    img.addEventListener("load", fit);
    addEventListener("resize", fit);

    // The room's posted images, in the order they were posted: those loaded in the feed.
    const gallery = from?.matches("a.gsn-cm-shot")
      ? [
          ...panel.querySelectorAll<HTMLAnchorElement>(
            ".gsn-cm-feed a.gsn-cm-shot, .gsn-cm-item a.gsn-cm-shot",
          ),
        ]
      : [];
    let at = from ? gallery.indexOf(from as HTMLAnchorElement) : -1;
    const prev = document.createElement("button"),
      next = document.createElement("button");
    if (at >= 0 && gallery.length > 1) {
      prev.type = next.type = "button";
      prev.className = "gsn-cm-lightbox-nav prev";
      next.className = "gsn-cm-lightbox-nav next";
      prev.setAttribute("aria-label", "Earlier image");
      next.setAttribute("aria-label", "Later image");
      prev.title = "Earlier image (←)";
      next.title = "Later image (→)";
      prev.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`;
      next.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
      dlg.append(prev, next);
    }
    const count = dlg.appendChild(document.createElement("p"));
    count.className = "gsn-cm-lightbox-count";
    const sync = () => {
      prev.hidden = at <= 0;
      next.hidden = at < 0 || at >= gallery.length - 1;
      count.hidden = at < 0 || gallery.length < 2;
      count.textContent = `${at + 1} / ${gallery.length}`;
    };
    const go = (step: number) => {
      const to = gallery[at + step];
      if (!to) return;
      at += step;
      from = to;
      const alt = to.querySelector("img")?.alt || to.title;
      scale = 1;
      tx = ty = 0;
      apply();
      img.alt = alt;
      img.src = to.href;
      dlg.setAttribute("aria-label", alt);
      dlg.querySelector<HTMLAnchorElement>(".gsn-cm-lightbox-open")?.setAttribute("href", to.href);
      sync();
    };
    sync();
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else return;
      e.preventDefault();
    });
    img.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      grab = { id: e.pointerId, x: e.clientX, y: e.clientY, tx, ty };
      dragged = false;
      img.setPointerCapture(e.pointerId);
      img.classList.add("grabbing");
    });
    img.addEventListener("pointermove", (e) => {
      if (!grab || e.pointerId !== grab.id) return;
      const dx = e.clientX - grab.x,
        dy = e.clientY - grab.y;
      if (Math.hypot(dx, dy) > 3) dragged = true;
      tx = grab.tx + dx;
      ty = grab.ty + dy;
      apply();
    });
    const release = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      grab = null;
      img.classList.remove("grabbing");
    };
    img.addEventListener("pointerup", release);
    img.addEventListener("pointercancel", release);
    dlg.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const next = Math.min(
          8,
          Math.max(0.5, scale * Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0015))),
        );
        // Zoom about the pointer: the point under it stays under it.
        const r = img.getBoundingClientRect();
        const cx = r.left + r.width / 2,
          cy = r.top + r.height / 2;
        const k = next / scale;
        tx += (e.clientX - cx) * (1 - k);
        ty += (e.clientY - cy) * (1 - k);
        scale = next;
        apply();
      },
      { passive: false },
    );
    img.addEventListener("dblclick", () => {
      scale = 1;
      tx = ty = 0;
      img.classList.add("easing");
      apply();
      setTimeout(() => img.classList.remove("easing"), 260);
    });
    dlg.addEventListener("click", (e) => {
      if (dragged) {
        dragged = false;
        return;
      }
      if (
        !(e.target as Element).closest(
          "img, .gsn-cm-lightbox-open, .gsn-cm-lightbox-nav, .gsn-cm-lightbox-count",
        )
      )
        dlg.close();
    });
    dlg.addEventListener("close", () => {
      removeEventListener("resize", fit);
      dlg.remove();
      if (from?.isConnected) from.focus({ preventScroll: true });
      else focusComposer();
    });
    (document.getElementById("gsn-app") ?? document.body).append(dlg);
    dlg.showModal();
  };

  const SHORTCUTS: [string, string][] = [
    ["Enter", "Send the message"],
    ["Shift + Enter", "New line"],
    ["Ctrl + B / I / U", "Bold, italic, underline"],
    ["Ctrl + Z / Shift + Ctrl + Z", "Undo, redo in the message box"],
    ["Ctrl + F", "Search local history"],
    ["Shift + Click", "Select messages; again to select up to another"],
    ["?", "Keyboard shortcuts"],
    ["Esc", "Close a menu, the search, a selection or a reply; then leave Chat"],
  ];
  const openShortcuts = () =>
    modal(
      "Keyboard shortcuts",
      `<dl class="gsn-cm-keys">${SHORTCUTS.map(
        ([k, what]) =>
          `<dt>${k
            .split(" / ")
            .map((x) =>
              x
                .split(" + ")
                .map((y) => `<kbd>${esc(y)}</kbd>`)
                .join(" + "),
            )
            .join(" / ")}</dt><dd>${esc(what)}</dd>`,
      ).join("")}</dl>
      <p>On a touch keyboard, Enter starts a new line; send with the arrow button.</p>`,
    );

  const openEditRoom = (room: Room) =>
    modal(
      room.parent ? "Edit thread" : "Edit room",
      `<form class="gsn-cm-edit-room">
        <label><span>Title</span><input type="text" name="title" maxlength="${TITLE_MAX}" required value="${esc(room.title)}" /></label>
        <label><span>Description <em>Markdown: **bold**, *italic*, [[note]], links, "- " lists</em></span><textarea name="description" rows="6" maxlength="2000">${esc(room.description)}</textarea></label>
        <p class="gsn-cm-error" role="alert" hidden></p>
        <div class="gsn-cm-set-actions"><button type="submit" class="gsn-cm-set-btn primary">Save</button><button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button></div>
      </form>`,
      (dlg) => {
        const form = dlg.querySelector<HTMLFormElement>("form")!;
        form.querySelector<HTMLInputElement>('[name="title"]')?.focus();
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const data = new FormData(form);
          const title = String(data.get("title") ?? "").trim();
          if (!title) return;
          const save = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
          save.disabled = true;
          save.textContent = "Saving…";
          comms
            .editRoom(room.id, title, String(data.get("description") ?? "").trim())
            .then(() => dlg.close())
            .catch((err: Error) => {
              const note = form.querySelector<HTMLElement>(".gsn-cm-error")!;
              note.hidden = false;
              note.textContent = err.message || "The server did not accept the change.";
              save.disabled = false;
              save.textContent = "Save";
            });
        });
      },
    );

  // An admin's or moderator's /kick: removes someone from the room, with a reason the room's
  // notice names.
  const openKick = (room: Room, userId: string) => {
    const name = userName(userId, comms.users.get(userId)?.name ?? userId);
    return modal(
      `Remove ${name}`,
      `<form class="gsn-cm-edit-room">
        <p>Removes <b>${esc(name)}</b> <span class="gsn-cm-handle">@${esc(userId)}</span> from <b>${esc(room.title)}</b>. Everyone in it sees a notice; they can join again unless the room is private.</p>
        <label><span>Reason <em>optional, shown in the notice</em></span><input type="text" name="reason" maxlength="200" autocomplete="off" /></label>
        <p class="gsn-cm-error" role="alert" hidden></p>
        <div class="gsn-cm-set-actions"><button type="submit" class="gsn-cm-set-btn primary">Remove</button><button type="button" class="gsn-cm-set-btn" data-modal="close">Cancel</button></div>
      </form>`,
      (dlg) => {
        const form = dlg.querySelector<HTMLFormElement>("form")!;
        form.querySelector<HTMLInputElement>('[name="reason"]')?.focus();
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const save = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
          save.disabled = true;
          save.textContent = "Removing…";
          comms
            .kick(room.id, userId, String(new FormData(form).get("reason") ?? ""))
            .then(() => dlg.close())
            .catch((err: Error) => {
              const note = form.querySelector<HTMLElement>(".gsn-cm-error")!;
              note.hidden = false;
              note.textContent = err.message || "The server did not remove them.";
              save.disabled = false;
              save.textContent = "Remove";
            });
        });
      },
    );
  };

  // The room menu closes on a click anywhere outside it.
  const closeRoomMenu = () => {
    if (!ui.roomMenu) return;
    ui.roomMenu = "";
    renderPanel();
  };

  // The panel is redrawn from strings, but the feed's rows are kept wherever a row's markup
  // did not change: a redraw for a reply, a menu or a new message then leaves loaded
  // images and everything else on screen untouched (rebuilding them flashed the feed).
  const rowSource = new WeakMap<Element, string>();
  // Until then, each redraw puts the feed at its end: set by Send, so what I sent comes into
  // view when it arrives, from wherever I was reading. Scrolling myself ends it.
  const SENT_END_MS = 4000;
  let sentEndUntil = 0;
  // A message glided to (a reply's quote or a message link clicked): for a moment each
  // redraw aims the glide at it again, as a page of history loaded above on the way moves
  // it (and stops the glide). Scrolling myself ends it, as it ends sentEndUntil.
  const GLIDE_FOLLOW_MS = 1500;
  let glideFor: { id: string; until: number } | null = null;
  const releaseSentEnd = () => {
    sentEndUntil = 0;
    glideFor = null;
  };
  // The scrollTop that centres `el` in `feed`, or, for one taller than the feed can centre
  // with room to spare, puts its top just under the feed's top: a message is read from its
  // start, so its start is always in view.
  const centredTop = (feed: HTMLElement, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const f = feed.getBoundingClientRect();
    const top = feed.scrollTop + r.top - f.top;
    return top - Math.max((feed.clientHeight - r.height) / 2, 16);
  };
  const keepFeedNodes = (old: HTMLElement | null, next: HTMLElement) => {
    const pool = new Map<string, Element[]>();
    for (const el of old?.children ?? []) {
      const src = rowSource.get(el);
      if (src === undefined) continue;
      const list = pool.get(src);
      if (list) list.push(el);
      else pool.set(src, [el]);
    }
    for (const el of [...next.children]) {
      const src = el.outerHTML;
      const kept = pool.get(src)?.shift();
      if (kept) {
        el.replaceWith(kept);
        rowSource.set(kept, src);
      } else rowSource.set(el, src);
    }
  };

  // Draws `html` into the panel without taking `feed` out of the page: the panel's other parts
  // are replaced around it and its rows are patched in place, unchanged rows (matched by their
  // markup, as keepFeedNodes does) staying where they are. Returns false, changing nothing, when
  // the new markup has no feed in the same place.
  const swapKeepingFeed = (html: string, feed: HTMLElement): boolean => {
    const main = feed.parentElement;
    if (!main || main.parentElement !== panel || !main.classList.contains("gsn-cm-main"))
      return false;
    const tpl = document.createElement("div");
    tpl.innerHTML = html;
    const fresh = tpl.querySelector<HTMLElement>(".gsn-cm-feed");
    const freshMain = fresh?.parentElement;
    if (
      !fresh ||
      !freshMain ||
      freshMain.parentElement !== tpl ||
      !freshMain.classList.contains("gsn-cm-main")
    )
      return false;

    // The feed's rows: each new row is an unchanged old one where there is one.
    const pool = new Map<string, Element[]>();
    for (const el of feed.children) {
      const src = rowSource.get(el);
      if (src === undefined) continue;
      const list = pool.get(src);
      if (list) list.push(el);
      else pool.set(src, [el]);
    }
    const rows = [...fresh.children].map((el) => {
      const src = el.outerHTML;
      const old = pool.get(src)?.shift();
      rowSource.set(old ?? el, src);
      return old ?? el;
    });
    const keep = new Set<Node>(rows);
    for (const el of [...feed.childNodes]) if (!keep.has(el)) el.remove();
    let at: ChildNode | null = feed.firstChild;
    for (const row of rows) {
      if (row === at) at = at.nextSibling;
      else feed.insertBefore(row, at);
    }
    for (const a of fresh.getAttributeNames()) feed.setAttribute(a, fresh.getAttribute(a)!);
    for (const a of feed.getAttributeNames()) if (!fresh.hasAttribute(a)) feed.removeAttribute(a);

    // Around the feed: the rest of the column, then the rest of the panel.
    const around = (parent: Element, keepEl: Element, from: Element, mark: Element) => {
      for (const n of [...parent.childNodes]) if (n !== keepEl) n.remove();
      const nodes = [...from.childNodes];
      const i = nodes.indexOf(mark);
      keepEl.before(...nodes.slice(0, i));
      keepEl.after(...nodes.slice(i + 1));
    };
    around(main, feed, freshMain, fresh);
    for (const a of freshMain.getAttributeNames()) main.setAttribute(a, freshMain.getAttribute(a)!);
    around(panel, main, tpl, freshMain);
    return true;
  };

  // The room's two views, beside its "…" in the header: a pill behind the one in view. The
  // header is drawn afresh each time, so the pill starts where it last was and is moved over
  // on the next frame, and slides.
  let pillAt: (typeof ROOM_VIEWS)[number] | null = null; // null: none drawn yet, so no slide
  const roomViewNav = () => {
    const at = ui.view === "chat" ? "chat" : "forum";
    const from = pillAt ?? at;
    pillAt = at;
    if (from !== at)
      requestAnimationFrame(() => {
        const nav = panel.querySelector<HTMLElement>(".gsn-cm-room-views");
        if (!nav) return;
        void nav.offsetWidth; // the old place drawn first, so the move transitions
        nav.dataset.at = at;
      });
    return `<nav class="gsn-cm-room-views" aria-label="Room views" data-at="${from}">
    ${ROOM_VIEWS.map((view) => {
      // An inquiry's page is part of the forum.
      const selected = view === at;
      const label = view[0].toUpperCase() + view.slice(1);
      // From an inquiry's page, its chat is the inquiry's own timeline; from an inquiry's
      // chat, its forum is the inquiry's page.
      const inThread = ui.timeline !== ui.room && comms.rooms.has(ui.timeline);
      const to =
        inThread &&
        ((view === "chat" && ui.view === "item") || (view === "forum" && ui.view === "chat"))
          ? ui.timeline
          : ui.room;
      const kind = view === "chat" ? "r" : to === ui.room ? view : "item";
      return `<a href="#${kind}/${encodeURIComponent(to)}" data-room-view="${view}"${selected ? ' aria-current="page"' : ""}>${label}</a>`;
    }).join("")}
  </nav>`;
  };

  // ---- the forum: a room's inquiries, ranked ----

  // Rooms whose forum has been read once: until then "top" has nothing to rank by, and after
  // it a new inquiry does not put the list away.
  const rankedRooms = new Set<string>();
  const openedAt = (t: Room) => (Number(t.id) > 1e12 ? Number(t.id) : t.latest);

  // The outside page an inquiry is about: the first one its title, description or first
  // message links, and that message's preview of it.
  const inquiryLink = (t: Room) => {
    const opening = comms.tallies.get(t.id)?.opening;
    const text = [t.title, t.description, opening?.text ?? ""].join("\n");
    const url = previewLinks(text).find((link) => new URL(link).host !== window.location.host);
    const cards = opening
      ? embedsOf(opening.raw?.body, opening.raw?.ext?.gsn_link_previews).filter(
          (e) => e.kind === "link" && e.og,
        )
      : [];
    return { url, card: cards.find((e) => e.url === url) ?? (url ? cards[0] : undefined) };
  };

  // The first words of a text: a line that is only a link is listed as the inquiry's site.
  const excerptOf = (text: string) =>
    peekText(
      text
        .split("\n")
        .filter((line) => !bareUrl(line))
        .join("\n"),
    );

  // An inquiry as the forum heads it: one titled by a bare link goes by the page's own title.
  const inquiryHeading = (t: Room) => {
    const { url, card } = inquiryLink(t);
    const bare = bareUrl(t.title);
    // A page that could not be read has its host for a title, which says less than its address.
    const named =
      card?.og?.title && card.og.title !== new URL(card.url ?? url!).hostname ? card.og.title : "";
    const title = (bare && named) || bare || t.title;
    const said = comms.tallies.get(t.id)?.opening?.text.trim() ?? "";
    const excerpt =
      excerptOf(t.description) ||
      (said === t.title.trim() ? "" : excerptOf(said)) ||
      (named && card?.og?.description) ||
      "";
    return { url, card, title, excerpt: excerpt === title || bareUrl(excerpt) ? "" : excerpt };
  };

  const count = (n: number, one: string, many = `${one}s`, more = false) =>
    `${n}${more ? "+" : ""} ${n === 1 && !more ? one : many}`;

  const forumList = (room: Room) => {
    const threads = threadsOf(room);
    const quiet = (text: string) => `<p class="gsn-cm-quiet">${text}</p>`;
    if (!threads.length)
      return quiet(
        comms.loadingThreads.has(room.id)
          ? "Loading inquiries…"
          : `Nothing here yet.${readOnly() ? "" : " Submit the first inquiry."}`,
      );
    const key = roomKey(room.id);
    const tally = (t: Room) => comms.tallies.get(t.id);
    if (threads.every((t) => tally(t)?.latest)) rankedRooms.add(key);
    if (ui.forumSort === "top" && !rankedRooms.has(key) && comms.status === "connected")
      return quiet("Loading inquiries…");
    const heading = new Map(threads.map((t) => [t.id, inquiryHeading(t)]));
    // Top: the most thumbs up on the opening message; level, the newer first.
    const ups = (t: Room) => tally(t)?.ups ?? 0;
    threads.sort(
      {
        top: (a: Room, b: Room) => ups(b) - ups(a) || openedAt(b) - openedAt(a),
        new: (a: Room, b: Room) => openedAt(b) - openedAt(a),
        active: (a: Room, b: Room) => b.latest - a.latest,
        "a–z": (a: Room, b: Room) =>
          heading.get(a.id)!.title.localeCompare(heading.get(b.id)!.title, undefined, {
            sensitivity: "base",
            numeric: true,
          }),
      }[ui.forumSort],
    );
    const query = ui.forumQuery.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const saved = savedInquiries();
    const mayVote = comms.status === "connected" && !readOnly();
    const rows = threads.flatMap((t, i) => {
      // Titles only, as on a link aggregator: what it says is on its page.
      const { url, card, title } = heading.get(t.id)!;
      const subject = `${title} ${t.title} ${t.description}`.toLocaleLowerCase();
      if (!query.every((word) => subject.includes(word))) return [];
      const stat = tally(t);
      const id = esc(t.id);
      const href = `#item/${encodeURIComponent(t.id)}`;
      const mine = (comms.me && stat?.voteBy(comms.me.id)) || 0;
      const votable = mayVote && !!stat?.opening;
      const points = stat?.points ?? 0;
      const n = stat?.comments ?? 0;
      const pinned = saved.has(`pin:${t.id}`);
      const time = (at: number, text: string) =>
        `<time datetime="${new Date(at).toISOString()}" title="${esc(new Date(at).toLocaleString())}">${esc(text)}</time>`;
      const opened = openedAt(t);
      // Upvotes only, as on a link aggregator: a caret, the points in the small print.
      const upvote = () => {
        const on = mine === 1;
        const why = votable
          ? on
            ? "Take back your vote"
            : `Upvote (${UPVOTE} on its first message)`
          : stat?.opening
            ? "Sign in to vote"
            : "Nothing to vote on until its first message";
        return `<button type="button" class="gsn-cm-post-vote" data-cm="forum-vote" data-vote="1" data-room="${id}" data-cm-fk="vote:1:${id}" aria-pressed="${on}" aria-label="Upvote ${esc(title)}" title="${why}"${votable ? "" : ' aria-disabled="true"'}><svg viewBox="5 7 14 8" aria-hidden="true"><path d="M18 14l-6 -6l-6 6h12"/></svg></button>`;
      };
      // Names, not faces: the ledger is text, as a link aggregator's is.
      const meta = [
        // "12 points by ada", as one phrase.
        [
          stat?.opening ? `<span class="gsn-cm-post-score">${pointWords(points)}</span>` : "",
          stat?.author ? `by <b>${esc(userName(stat.author))}</b>` : "",
        ]
          .filter(Boolean)
          .join(" "),
        ...(opened ? [time(opened, agoWords(opened))] : []),
        // The way into its page, in words, as a link aggregator's is.
        `<a href="${href}" data-cm-topic="${id}" class="gsn-cm-post-comments" data-cm-fk="comments:${id}" title="Open the inquiry">${count(n, "comment", "comments", stat?.more)}</a>`,
        `<button type="button" data-cm="forum-pin" data-room="${id}" data-cm-fk="pin:${id}" aria-pressed="${pinned}" title="${pinned ? "Unpin from sidebar" : "Pin to sidebar"}">${pinned ? "unpin" : "pin"}</button>`,
      ];
      const img = card?.image && ownMedia(card.image.url) ? card.image : undefined;
      return [
        `<li class="gsn-cm-post${mine ? " voted" : ""}${t.unread ? " unread" : ""}">
        <span class="gsn-cm-post-rank" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
        <div class="gsn-cm-post-votes">${upvote()}</div>
        <div class="gsn-cm-post-main">
          <p class="gsn-cm-post-title">${
            // About a page: the title goes to it, in a new tab, as a link aggregator's does; its
            // comments link opens the inquiry. With no page, the title opens the inquiry.
            url
              ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-cm-fk="title:${id}">${wordsHtml(title)}</a>`
              : `<a href="${href}" data-cm-topic="${id}" data-cm-fk="title:${id}">${wordsHtml(title)}</a>`
          }${url ? ` <a class="gsn-cm-post-site" href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-cm-fk="site:${id}">${esc(linkSite(url))}${icon("out")}</a>` : ""}</p>
          <p class="gsn-cm-post-meta">${meta.map((part) => `<span>${part}</span>`).join("")}</p>
        </div>
        ${img ? `<img class="gsn-cm-post-thumb" src="${esc(img.url)}" alt="" loading="lazy" referrerpolicy="no-referrer" />` : ""}
        <div class="gsn-cm-post-talk">
          <small>${t.unread ? `<span class="gsn-cm-post-new">${t.unread > 99 ? "99+" : t.unread} new</span>` : t.latest ? time(t.latest, agoWords(t.latest)) : ""}</small>
        </div>
      </li>`,
      ];
    });
    return rows.length
      ? `<ol class="gsn-cm-posts">${rows.join("")}</ol>`
      : quiet("No inquiries match your search.");
  };

  // The forum's part of the room's header: what it holds, its order, search and submit.
  const forumTools = () => {
    // The forum's figures are in the aside (asideHtml).
    return `<div class="gsn-cm-forum-sorts" role="group" aria-label="Order">${FORUM_SORTS.map(
      (sort) =>
        `<button type="button" data-cm="forum-sort" data-sort="${sort}" data-cm-fk="sort:${sort}" aria-pressed="${ui.forumSort === sort}">${sort === "a–z" ? "A–Z" : sort[0].toUpperCase() + sort.slice(1)}</button>`,
    ).join("")}</div>
      <label class="gsn-cm-forum-search">${icon("search")}<input type="search" name="forum-query" aria-label="Search inquiries" placeholder="Search…" value="${esc(ui.forumQuery)}" /></label>
      ${comms.status === "connected" && !readOnly() ? `<button type="button" class="gsn-cm-forum-submit" data-cm="new-inquiry" data-cm-fk="submit" aria-label="Submit an inquiry" title="Submit an inquiry">${icon("plus")}<span>Submit</span></button>` : ""}`;
  };

  const forumHtml = (room: Room) => `<section class="gsn-cm-forum" aria-label="Forum">
      <div class="gsn-cm-topic-results">${forumList(room)}</div>
    </section>`;

  // ---- an inquiry's page: the story, a box to answer it, and its comments threaded ----
  // The opening message is the story (its votes are the forum's points); every other message
  // is a comment under the one it replies to.

  const pointsOf = (m: Message) => {
    let n = 0;
    for (const emojis of m.reactions.values()) n += voteIn(emojis);
    return n;
  };
  const pointWords = (n: number) => `${n < 0 ? `−${-n}` : n} point${Math.abs(n) === 1 ? "" : "s"}`;
  const agoTime = (at: number) =>
    `<time datetime="${new Date(at).toISOString()}" title="${esc(new Date(at).toLocaleString())}">${esc(agoWords(at))}</time>`;

  // Upvotes only, as in the forum's list.
  const itemVote = (m: Message | undefined, label: string) => {
    const may = !!m && comms.status === "connected" && !readOnly() && !!comms.me;
    const on = !!m && !!comms.me && voteIn(m.reactions.get(comms.me.id) ?? []) === 1;
    const why = may
      ? on
        ? "Take back your vote"
        : "Upvote"
      : m
        ? "Sign in to vote"
        : "Nothing to vote on yet";
    return `<button type="button" class="gsn-cm-post-vote" data-cm="item-vote" data-id="${esc(m?.id ?? "")}" data-vote="1" data-cm-fk="ivote:1:${esc(m?.id ?? "")}" aria-pressed="${on}" aria-label="Upvote ${esc(label)}" title="${why}"${may ? "" : ' aria-disabled="true"'}><svg viewBox="5 7 14 8" aria-hidden="true"><path d="M18 14l-6 -6l-6 6h12"/></svg></button>`;
  };

  // A reply box: under the story always, under a comment once its "reply" is pressed.
  const itemForm = (to: string, label: string) => {
    if (comms.status !== "connected" || readOnly()) return "";
    const draft = ui.itemDrafts.get(to) ?? "";
    return `<div class="gsn-cm-item-form">
      <textarea name="item-reply:${esc(to)}" rows="${to ? 4 : 6}" aria-label="${esc(label)}" placeholder="${to ? "Reply…" : "Add a comment…"}">${esc(draft)}</textarea>
      ${ui.itemError && ui.itemReply === to ? `<p class="gsn-cm-item-error" role="alert">${esc(ui.itemError)}</p>` : ""}
      <p class="gsn-cm-item-actions"><button type="button" class="gsn-cm-item-send" data-cm="item-send" data-id="${esc(to)}">${to ? "reply" : "add comment"}</button>${
        to ? `<button type="button" data-cm="item-cancel">cancel</button>` : ""
      }<small>${navigator.platform.startsWith("Mac") ? "⌘" : "Ctrl"}+Enter</small></p>
    </div>`;
  };

  // Closes the comment being edited, dropping its draft, and gives focus back to its edit link.
  const closeItemEdit = () => {
    const id = ui.itemEdit;
    ui.itemEdit = "";
    ui.itemError = "";
    ui.itemDrafts.delete(`edit:${id}`);
    renderPanel();
    panel
      .querySelector<HTMLElement>(`[data-cm-fk="edit:${CSS.escape(id)}"]`)
      ?.focus({ preventScroll: true });
  };

  // One of my comments, edited in place: its text in a box like the reply box. Drafts are
  // kept under `edit:<id>`, beside the reply drafts.
  const itemEditForm = (m: Message) => {
    const id = esc(m.id);
    const draft = ui.itemDrafts.get(`edit:${m.id}`) ?? m.text;
    return `<div class="gsn-cm-item-form">
      <textarea name="item-edit:${id}" rows="4" aria-label="Edit your comment">${esc(draft)}</textarea>
      ${ui.itemError && ui.itemEdit === m.id ? `<p class="gsn-cm-item-error" role="alert">${esc(ui.itemError)}</p>` : ""}
      <p class="gsn-cm-item-actions"><button type="button" class="gsn-cm-item-send" data-cm="item-save" data-id="${id}">save</button><button type="button" data-cm="item-edit-cancel">cancel</button><small>${navigator.platform.startsWith("Mac") ? "⌘" : "Ctrl"}+Enter</small></p>
    </div>`;
  };

  const itemHtml = (room: Room) => {
    const t = comms.rooms.get(ui.timeline);
    const quiet = (text: string) => `<p class="gsn-cm-quiet">${text}</p>`;
    const wrap = (inner: string) =>
      `<section class="gsn-cm-forum gsn-cm-item" aria-label="Inquiry">${inner}</section>`;
    if (!t || t === room) return wrap(quiet("This inquiry is not here."));
    const all = comms.messages.get(t.id);
    const loading = !all || comms.hasOlder(t.id);
    const msgs = (all ?? []).filter((m) => !m.notice);
    const opening = loading ? undefined : msgs[0];
    const { url, title } = inquiryHeading(t);
    const stat = comms.tallies.get(t.id);
    const author = stat?.author || opening?.from.id || "";
    const points = opening ? pointsOf(opening) : 0;
    const comments = loading ? [] : msgs.slice(1);
    const pinned = savedInquiries().has(`pin:${t.id}`);
    // What the story says beyond its title: its description, then its opening message.
    const said = [t.description, opening?.text ?? ""]
      .map((text) => text.trim())
      .filter(
        (text, i, list) =>
          text && text !== t.title.trim() && !bareUrl(text) && list.indexOf(text) === i,
      );
    // As the ledger's small print: "3 points by ada", when, comments, then the ways out, pin last.
    const sub = [
      `<span>${[
        opening ? `<span class="gsn-cm-post-score">${pointWords(points)}</span>` : "",
        author ? `by <b>${esc(userName(author))}</b>` : "",
      ]
        .filter(Boolean)
        .join(" ")}</span>`,
      `<span>${agoTime(openedAt(t))}</span>`,
      loading ? "" : `<span>${count(comments.length, "comment", "comments")}</span>`,
      `<span><a href="#r/${encodeURIComponent(t.id)}" title="Read it as a chat">chat</a></span>`,
      `<span><button type="button" data-cm="forum-pin" data-room="${esc(t.id)}" data-cm-fk="pin:${esc(t.id)}" aria-pressed="${pinned}" title="${pinned ? "Unpin from sidebar" : "Pin to sidebar"}">${pinned ? "unpin" : "pin"}</button></span>`,
    ].filter((part) => part && part !== "<span></span>");
    // A guest reads the inquiry but cannot comment: the latch takes the comment box's place,
    // in a frame of the same size, and says so.
    const guestNote = readOnly()
      ? `<aside class="gsn-cm-item-guest" aria-label="Commenting">
          <div class="gsn-cm-sealed-slot" data-cm-sealed></div>
          <div class="gsn-cm-item-guest-text">
            <p class="gsn-cm-sealed-read" aria-hidden="true">latch · ${esc(sealedRead)}</p>
            <p class="gsn-cm-sealed-hint">Guests can read this inquiry. Sign in with a passkey to comment.</p>
            <button type="button" class="gsn-cm-set-btn primary" data-cm="signin">Sign in</button>
          </div>
        </aside>`
      : "";
    const story = `<article class="gsn-cm-item-story${opening && comms.me && voteIn(opening.reactions.get(comms.me.id) ?? []) ? " voted" : ""}">
      <div class="gsn-cm-post-votes">${itemVote(opening, title)}</div>
      <div class="gsn-cm-item-main">
        <h3 class="gsn-cm-post-title">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${wordsHtml(title)}</a> <a class="gsn-cm-post-site" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(linkSite(url))}${icon("out")}</a>` : `<span>${wordsHtml(title)}</span>`}</h3>
        <p class="gsn-cm-post-meta">${sub.join("")}</p>
      </div>
      <div class="gsn-cm-item-main gsn-cm-item-body">
        ${said.map((text) => textHtml(text)).join("")}
        ${opening ? embedsHtml(opening) : ""}
        ${guestNote || itemForm("", `Comment on ${title}`)}
      </div>
    </article>`;
    // Not even readable: the full sealed state stands in for the comments, and the latch
    // beside the story would only say it twice.
    if (!all && comms.sealed.has(t.id))
      return wrap(story.replace(guestNote, "") + sealedHtml("inquiry"));
    if (loading)
      return wrap(
        story +
          quiet(comms.status === "connected" ? "Loading comments…" : "Waiting for the connection…"),
      );
    const rows = commentTree(
      comments.map((m) => ({ id: m.id, replyTo: m.replyTo, at: m.at, points: pointsOf(m), m })),
      opening?.id ?? "",
      ui.itemFolded,
      ui.commentSort,
    ).map(({ comment: { m, points }, depth, parent, root, prev, next, folded, replies }) => {
      const id = esc(m.id);
      const name = userName(m.from.id, m.from.name);
      const jump = (to: string, label: string) =>
        to
          ? `<span><button type="button" data-cm="item-goto" data-id="${esc(to)}">${label}</button></span>`
          : "";
      const meta = [
        `<span><b${m.from.id === author ? ' class="op" title="Asked this"' : ""}>${esc(name)}</b></span>`,
        `<span>${agoTime(m.at)}</span>`,
        // Edited shows here, beside the time, not at the end of the comment's text.
        m.edited ? `<span class="gsn-cm-edited" title="Edited">(edited)</span>` : "",
        points ? `<span>${pointWords(points)}</span>` : "",
        jump(depth > 1 ? root : "", "root"),
        jump(parent, "parent"),
        jump(prev, "prev"),
        jump(next, "next"),
        `<span><button type="button" class="gsn-cm-item-fold" data-cm="item-fold" data-id="${id}" data-cm-fk="fold:${id}" aria-expanded="${!folded}" title="${folded ? "Show" : "Hide"} this comment${replies ? " and its replies" : ""}">${folded ? `[+${replies + 1}]` : "[–]"}</button></span>`,
      ].filter(Boolean);
      return `<div class="gsn-cm-item-comment${folded ? " folded" : ""}${depth ? " nested" : ""}${replies && !folded ? " has-replies" : ""}" data-cm-item="${id}" style="--depth:${Math.min(depth, 12)}">
        ${folded ? "<span></span>" : `<div class="gsn-cm-post-votes">${itemVote(m, `${name}'s comment`)}</div>`}
        <div class="gsn-cm-item-main">
          <p class="gsn-cm-post-meta">${meta.join("")}</p>
          ${
            folded
              ? ""
              : `${ui.itemEdit === m.id ? itemEditForm(m) : m.text ? textHtml(m.text) : ""}${embedsHtml(m)}
          ${
            ui.itemReply === m.id
              ? itemForm(m.id, `Reply to ${name}`)
              : ui.itemEdit !== m.id && comms.status === "connected" && !readOnly()
                ? `<p class="gsn-cm-item-actions"><button type="button" data-cm="item-reply" data-id="${id}" data-cm-fk="reply:${id}">reply</button>${
                    // As the message menu's Edit: only the author, and only text.
                    comms.me && m.from.id === comms.me.id && m.text
                      ? `<button type="button" data-cm="item-edit" data-id="${id}" data-cm-fk="edit:${id}">edit</button>`
                      : ""
                  }</p>`
                : ""
          }`
          }
        </div>
      </div>`;
    });
    return wrap(
      story +
        (rows.length
          ? `<section class="gsn-cm-item-comments" aria-label="Comments"><div class="gsn-cm-item-comments-head"><h4>Comments <span>/ ${comments.length}</span></h4><div class="gsn-cm-item-sorts" role="group" aria-label="Order comments">${COMMENT_SORTS.map(
              (sort) =>
                `<button type="button" data-cm="comment-sort" data-sort="${sort}" data-cm-fk="comment-sort:${sort}" aria-pressed="${ui.commentSort === sort}">${sort}</button>`,
            ).join("")}</div></div>${rows.join("")}</section>`
          : `<section class="gsn-cm-item-comments" aria-label="Comments"><h4>Comments <span>/ 0</span></h4>${quiet(`None yet.${readOnly() ? "" : " Add the first one above."}`)}</section>`),
    );
  };

  // A room or inquiry the server will not open to a guest (comms.sealed): said once, with a
  // figure, instead of a "Loading…" that would never end. The figure is mounted once and moved
  // into each redraw's slot, so it does not draw itself in again every time the panel redraws.
  const sealedHtml = (what: "room" | "inquiry") => `<div class="gsn-cm-sealed">
      <div class="gsn-cm-sealed-slot" data-cm-sealed></div>
      <p class="gsn-cm-sealed-read" aria-hidden="true">latch · ${esc(sealedRead)}</p>
      <p class="gsn-cm-sealed-title">Sealed to guests</p>
      <p class="gsn-cm-sealed-hint">Guests cannot open this ${what}. Sign in with a passkey to join it.</p>
      <button type="button" class="gsn-cm-set-btn primary" data-cm="signin">Sign in</button>
    </div>`;
  let sealedFigure: HTMLElement | null = null;
  let sealedRead = "sealed";
  const mountSealed = () => {
    const slot = panel.querySelector<HTMLElement>("[data-cm-sealed]");
    if (!slot) return;
    if (!sealedFigure) {
      sealedFigure = document.createElement("div");
      sealedFigure.className = "gsn-cm-sealed-figure";
      mountLatch(sealedFigure, (text) => {
        sealedRead = text;
        const out = panel.querySelector(".gsn-cm-sealed-read");
        if (out) out.textContent = `latch · ${text}`;
      });
    }
    slot.replaceWith(sealedFigure);
  };

  const renderPanel = () => {
    const room = comms.rooms.get(ui.room) ?? emptyRoom;
    emptyRoom.description =
      comms.status === "connected"
        ? "No rooms yet. Create one with the + beside Rooms."
        : comms.status === "connecting"
          ? "Connecting to the Apron server…"
          : "Not connected to the Apron server.";
    // Inputs are redrawn, so the focused one is found again by name.
    const active = document.activeElement as HTMLInputElement | null;
    const focusKey =
      active && panel.contains(active) && /^(INPUT|TEXTAREA)$/.test(active.tagName)
        ? active.name || (active.hasAttribute("data-cm-picker-q") ? "picker" : "")
        : "";
    const caret = focusKey ? active!.selectionStart : null;
    const selFocus = selectFocus();
    const forumFocus = active && panel.contains(active) ? active.dataset.cmFk : undefined;
    const forumTop =
      panel.dataset.view === ui.view &&
      panel.dataset.room === ui.room &&
      (ui.view !== "item" || panel.dataset.line === ui.timeline)
        ? (panel.querySelector<HTMLElement>(".gsn-cm-forum")?.scrollTop ?? 0)
        : 0;
    // The message editor: its selection and scroll, found again after the redraw.
    const oldEditor = editor();
    const editorSel =
      oldEditor && oldEditor.contains(document.activeElement)
        ? (selectionIn(oldEditor) ?? lastSel)
        : null;
    const editorTop = oldEditor?.scrollTop ?? 0;
    const feed = panel.querySelector<HTMLElement>(".gsn-cm-feed");
    // A feed drawn while hidden measured nothing, so it counts as at the bottom; so does one
    // I have just sent from (sentEndUntil).
    const pinned =
      !feed ||
      !feed.clientHeight ||
      performance.now() < sentEndUntil ||
      feed.scrollHeight - feed.scrollTop - feed.clientHeight < 40;
    // Not at the bottom: keep the first visible message where it is, so a page prepended
    // above (or anything else redrawn) does not move what the reader is looking at.
    let anchor: { id: string; offset: number } | null = null;
    if (feed && !pinned) {
      const feedTop = feed.getBoundingClientRect().top;
      for (const el of feed.querySelectorAll<HTMLElement>(".gsn-cm-msg")) {
        const r = el.getBoundingClientRect();
        if (r.bottom > feedTop) {
          anchor = { id: el.dataset.msg ?? "", offset: r.top - feedTop };
          break;
        }
      }
    }
    const top = feed?.scrollTop ?? 0;
    const sameLine = panel.dataset.line === ui.timeline;
    if (!sameLine) {
      // Another timeline: its own description, search and menu start closed.
      ui.descOpen = false;
      ui.search = null;
      ui.roomMenu = "";
      ui.away = false;
    }
    settleSelect(sameLine);
    const html = `
      <div class="gsn-cm-main">
        <header class="gsn-cm-head">
          <div class="gsn-cm-tabs"><h2>${
            // In a thread: the way back to the room it belongs to.
            ui.view === "chat" &&
            ui.timeline &&
            ui.timeline !== room.id &&
            comms.rooms.has(ui.timeline)
              ? `<button type="button" class="gsn-cm-back" data-cm="thread-back" aria-label="Back to ${esc(room.title)}" title="Back to ${esc(room.title)}">${icon("back")}</button>`
              : // On an inquiry's page: the way back to the forum's list.
                ui.view === "item" && room !== emptyRoom
                ? `<a class="gsn-cm-back" href="#forum/${encodeURIComponent(room.id)}" data-room-view="forum" aria-label="Back to the forum" title="Back to the forum">${icon("back")}</a>`
                : ""
          }<span class="gsn-cm-pip"></span><span>${wordsHtml(room.title)}</span>${
            ui.view === "chat" &&
            ui.timeline &&
            ui.timeline !== room.id &&
            comms.rooms.has(ui.timeline)
              ? `<span class="gsn-cm-sub">/ ${wordsHtml(comms.rooms.get(ui.timeline)!.title)}</span>`
              : ui.view === "forum" && room !== emptyRoom
                ? `<span class="gsn-cm-sub">/ Forum</span>`
                : ui.view === "item" && room !== emptyRoom
                  ? `<a class="gsn-cm-sub" href="#forum/${encodeURIComponent(room.id)}" data-room-view="forum" title="Back to the forum">/ Forum</a>`
                  : ""
          }</h2>${room === emptyRoom ? "" : ui.view === "chat" ? headTools() : forumTools()}${
            room === emptyRoom
              ? ""
              : `<button type="button" class="gsn-cm-aside-toggle" data-cm="aside" aria-controls="gsn-cm-aside" aria-expanded="${ui.asideOpen}" aria-label="Participants and linked notes" title="Participants and linked notes">${icon("people")}<span>${room.members.size}</span></button>`
          }${room === emptyRoom ? "" : roomViewNav()}${room === emptyRoom ? "" : roomMenuHtml()}</div>
        </header>
        ${room === emptyRoom || ui.view !== "chat" ? "" : descBanner() + searchHtml()}
        ${
          room === emptyRoom
            ? `<div class="gsn-cm-body"><p class="gsn-cm-quiet">${esc(room.description)}</p>${
                comms.status === "offline"
                  ? `<p class="gsn-cm-quiet"><button type="button" class="gsn-cm-more" data-cm="settings">Server settings…</button></p>`
                  : ""
              }</div>`
            : ui.view === "chat"
              ? body(room)
              : ui.view === "item"
                ? itemHtml(room)
                : forumHtml(room)
        }
      </div>
      <div class="gsn-cm-scrim" data-cm="aside-close" aria-hidden="true"></div>
      <aside class="gsn-cm-aside" id="gsn-cm-aside" aria-label="Room details">${room === emptyRoom ? "" : asideHtml(room)}</aside>`;
    // The same timeline redrawn keeps its feed element in the page, so its scroll position,
    // any momentum or smooth scroll in progress, and the browser's scroll anchoring all
    // survive: a page of history inserted above then leaves the view where it was.
    const kept = sameLine && feed?.isConnected ? swapKeepingFeed(html, feed) : null;
    if (!kept) panel.innerHTML = html;
    panel.dataset.line = ui.timeline;
    panel.dataset.view = ui.view;
    panel.dataset.room = ui.room;
    panel.classList.toggle("aside-open", ui.asideOpen);
    const next = panel.querySelector<HTMLElement>(".gsn-cm-feed");
    const forum = panel.querySelector<HTMLElement>(".gsn-cm-forum");
    if (forum) forum.scrollTop = forumTop;
    if (next && !kept) keepFeedNodes(sameLine ? feed : null, next);
    mountSealed();
    syncSelection();
    highlightChatCode(panel, href);
    mountTerminals(
      panel,
      (key) => {
        const at = key.indexOf(":");
        const e = comms
          .findMessage(key.slice(0, at))
          ?.embeds.find((x) => x.id === key.slice(at + 1));
        return e?.kind === "terminal" ? e : undefined;
      },
      serverOrigin,
    );
    if (next) {
      // After Send, the feed glides down to what I sent rather than jumping.
      if (sameLine && performance.now() < sentEndUntil) glideToEnd(next);
      else if (!sameLine || pinned) next.scrollTop = next.scrollHeight;
      else {
        // A kept feed is already where it was (the browser anchors it); a new one starts at 0.
        if (!kept) next.scrollTop = top;
        const el = anchor
          ? next.querySelector<HTMLElement>(`[data-msg="${CSS.escape(anchor.id)}"]`)
          : null;
        // Only a residual drift is corrected: writing scrollTop stops a scroll in progress.
        const drift =
          el && anchor
            ? el.getBoundingClientRect().top - next.getBoundingClientRect().top - anchor.offset
            : 0;
        if (Math.abs(drift) >= 1) next.scrollTop += drift;
      }
      // Near the top already, or too few messages to scroll: fetch older ones until the
      // feed fills or the log ends.
      if (next.scrollTop < OLDER_THRESHOLD || next.scrollHeight <= next.clientHeight + 4)
        wantOlder();
      syncAway(next);
      // A message link: bring the message into view once it has loaded, paging back for it.
      const jump = ui.jump;
      if (jump && jump.room === ui.timeline && comms.messages.has(jump.room)) {
        const el = next.querySelector<HTMLElement>(`[data-msg="${CSS.escape(jump.id)}"]`);
        if (el) {
          ui.jump = null;
          // Clicked in this feed: a glide to it, centred. A link opened (or another
          // timeline): there at once.
          if (jump.glide && sameLine) {
            glideFor = { id: jump.id, until: performance.now() + GLIDE_FOLLOW_MS };
            glideTo(next, centredTop(next, el));
          } else next.scrollTop = centredTop(next, el);
          // A kept row may still carry an earlier flash: restart it.
          el.classList.remove("flash");
          void el.offsetWidth;
          el.classList.add("flash");
          // Then drop it: redraws move kept rows back into the feed, and a reinserted node
          // restarts its animations, so a lingering class would flash it after every send.
          const done = () => el.classList.remove("flash");
          el.addEventListener("animationend", done, { once: true });
          window.setTimeout(done, 2600);
        } else if (comms.hasOlder(jump.room) && jump.tries < 40) {
          if (!comms.loadingOlder.has(jump.room)) {
            jump.tries++;
            void comms.loadOlder(jump.room);
          }
        } else ui.jump = null;
      } else if (glideFor) {
        const el = sameLine
          ? next.querySelector<HTMLElement>(`[data-msg="${CSS.escape(glideFor.id)}"]`)
          : null;
        if (!el || performance.now() > glideFor.until) glideFor = null;
        else glideTo(next, centredTop(next, el));
      }
    }
    if (focusKey) {
      const el =
        focusKey === "picker"
          ? panel.querySelector<HTMLInputElement>("[data-cm-picker-q]")
          : panel.querySelector<HTMLInputElement>(`:is(input, textarea)[name="${focusKey}"]`);
      el?.focus();
      if (el && caret !== null && el.type !== "url") el.setSelectionRange(caret, caret);
    }
    restoreSelectFocus(selFocus);
    if (forumFocus)
      panel
        .querySelector<HTMLElement>(`[data-cm-fk="${CSS.escape(forumFocus)}"]`)
        ?.focus({ preventScroll: true });
    // An inquiry's page shows every comment: its log is read back to the start.
    if (ui.view === "item" && comms.hasOlder(ui.timeline) && !comms.loadingOlder.has(ui.timeline))
      void comms.loadOlder(ui.timeline);
    const newEditor = editor();
    if (newEditor) {
      newEditor.scrollTop = editorTop;
      holdCaret(newEditor);
      if (editorSel) {
        newEditor.focus({ preventScroll: true });
        setCaret(
          newEditor,
          Math.min(editorSel.start, ui.draft.length),
          Math.min(editorSel.end, ui.draft.length),
        );
      }
    }
    updateSuggestions();
  };

  // ---- older messages ----
  // Scrolling near the top asks for the page before the oldest shown. Scroll events are
  // folded into one check per frame, requests are spaced out, and the store keeps one in
  // flight per timeline.
  const OLDER_THRESHOLD = 400; // px from the top
  const OLDER_GAP = 250; // ms between requests
  let olderAt = 0;
  let olderTimer = 0;
  let scrollFrame = 0;

  const wantOlder = () => {
    const id = ui.timeline;
    if (!id || !comms.hasOlder(id) || comms.loadingOlder.has(id)) return;
    const wait = olderAt + OLDER_GAP - Date.now();
    if (wait > 0) {
      clearTimeout(olderTimer);
      olderTimer = window.setTimeout(wantOlder, wait);
      return;
    }
    olderAt = Date.now();
    void comms.loadOlder(id);
  };

  const onScroll = (e: Event) => {
    const feed = e.target as HTMLElement;
    if (!feed.classList?.contains("gsn-cm-feed") || scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      if (!feed.isConnected) return;
      if (feed.scrollTop < OLDER_THRESHOLD) wantOlder();
      syncAway(feed);
    });
  };

  let frame = 0;
  const render = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    // An input method mid-composition owns the editor; redraw once it is done.
    if (composing) {
      renderAfterComposition = true;
      return;
    }
    settle();
    comms.typingOnlyIn(ui.view === "chat" ? ui.timeline : "");
    const sideFocus =
      side.contains(document.activeElement) && document.activeElement?.tagName === "INPUT";
    renderSide();
    renderMe();
    if (sideFocus) side.querySelector<HTMLInputElement>(".gsn-cm-adder input")?.focus();
    renderPanel();
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(render);
  };
  const linkPreviews = new LinkPreviews(() => {
    renderDraftPreviews();
    schedule();
  });

  const editor = () => panel.querySelector<HTMLElement>(".gsn-cm-composer [data-cm-editor]");
  let lastSel: { start: number; end: number } | null = null;
  let composing = false;
  let renderAfterComposition = false;

  const focusComposer = () => {
    const box = editor();
    if (!box) return;
    box.focus({ preventScroll: true });
    setCaret(box, ui.draft.length);
    lastSel = { start: ui.draft.length, end: ui.draft.length };
  };

  // ---- a wiped draft, offered back ----
  // Clearing most of the draft in one go (select all and delete, cut, pasting over it) keeps
  // what went, with Restore over the composer. Restore swaps: whatever the box holds by then
  // is kept in its place, so restoring never loses text either.
  const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;
  const restoreHtml = () => {
    const c = ui.cleared;
    if (!c || ui.editing) return "";
    const n = wordCount(c.text);
    return `<div class="gsn-cm-restore"><button type="button" class="gsn-cm-restore-go" data-cm="restore-draft">Restore</button><span>${n} word${n === 1 ? "" : "s"} removed</span><button type="button" class="gsn-cm-restore-x" data-cm="restore-dismiss" aria-label="Dismiss" title="Dismiss">${icon("close")}</button></div>`;
  };
  const syncRestore = (enter = false) => {
    const slot = panel.querySelector<HTMLElement>(".gsn-cm-restore-slot");
    if (!slot) return;
    slot.innerHTML = restoreHtml();
    if (enter) slot.firstElementChild?.classList.add("enter");
  };
  // After the draft changed from `before`: note a wipe, or let go of one the draft holds again.
  const noteWipe = (before: string) => {
    if (ui.editing || before === ui.draft) return;
    const after = ui.draft;
    let head = 0;
    while (head < before.length && head < after.length && before[head] === after[head]) head++;
    let tail = 0;
    while (
      tail < before.length - head &&
      tail < after.length - head &&
      before[before.length - 1 - tail] === after[after.length - 1 - tail]
    )
      tail++;
    const gone = before.slice(head, before.length - tail);
    if (wordCount(gone) >= 3 && gone.trim().length >= before.trim().length / 2) {
      ui.cleared = { text: before };
      syncRestore(true);
    } else if (ui.cleared && after.includes(ui.cleared.text.trim())) {
      // Undo (or retyping) brought it back.
      ui.cleared = null;
      syncRestore();
    }
  };
  const restoreDraft = () => {
    const c = ui.cleared;
    if (!c) return;
    const now = ui.draft;
    ui.draft = c.text;
    ui.cleared = now.trim() ? { text: now } : null;
    ui.sendError = "";
    focusComposer();
    paint(ui.draft.length);
    remember(ui.draft.length, false);
    syncRestore(true);
  };

  // ---- editing the draft ----
  // Undo is the editor's own: repainting the box clears the browser's history.
  const history: { text: string; caret: number; at: number }[] = [{ text: "", caret: 0, at: 0 }];
  let historyAt = 0;
  const remember = (caretAt: number, coalesce: boolean) => {
    const now = Date.now();
    history.length = historyAt + 1;
    const top = history[historyAt];
    if (coalesce && now - top.at < 600 && historyAt > 0) {
      top.text = ui.draft;
      top.caret = caretAt;
      top.at = now;
    } else {
      history.push({ text: ui.draft, caret: caretAt, at: now });
      if (history.length > 200) history.shift();
      historyAt = history.length - 1;
    }
  };
  const resetHistory = () => {
    history.length = 0;
    history.push({ text: ui.draft, caret: ui.draft.length, at: 0 });
    historyAt = 0;
  };

  // Repaints the box from the draft, with the selection at [start, end].
  const paint = (start: number, end = start) => {
    const box = editor();
    if (!box) return;
    const top = box.scrollTop;
    box.innerHTML = editorInner(ui.draft);
    box.classList.toggle("empty", ui.draft === "");
    syncCommand();
    announceTyping();
    box.scrollTop = top;
    setCaret(box, start, end);
    lastSel = { start, end };
    updateSuggestions();
    clearTimeout(draftPreviewTimer);
    draftPreviewTimer = window.setTimeout(renderDraftPreviews, 400);
    // Keep the caret in view as the box scrolls.
    const sel = window.getSelection();
    const rect = sel?.rangeCount ? sel.getRangeAt(0).getBoundingClientRect() : null;
    const boxRect = box.getBoundingClientRect();
    if (rect && rect.height) {
      if (rect.bottom > boxRect.bottom) box.scrollTop += rect.bottom - boxRect.bottom + 4;
      else if (rect.top < boxRect.top) box.scrollTop -= boxRect.top - rect.top + 4;
    }
  };

  // Replaces the selection with text (typed newlines, pastes, shortcuts).
  const insertText = (text: string, coalesce = false) => {
    const box = editor();
    if (!box) return;
    const sel = selectionIn(box) ?? lastSel ?? { start: ui.draft.length, end: ui.draft.length };
    const before = ui.draft;
    const next = spliceDraft(ui.draft, sel.start, sel.end, text);
    ui.draft = next.draft;
    ui.sendError = "";
    paint(next.at);
    remember(next.at, coalesce);
    noteWipe(before);
  };

  // Ctrl+B / I / U wrap the selection in markers, or unwrap it when already wrapped.
  const wrapSelection = (marker: string) => {
    const box = editor();
    const sel = box && selectionIn(box);
    if (!box || !sel) return;
    const { start, end } = sel;
    const before = ui.draft.slice(start - marker.length, start);
    const after = ui.draft.slice(end, end + marker.length);
    if (before === marker && after === marker) {
      ui.draft =
        ui.draft.slice(0, start - marker.length) +
        ui.draft.slice(start, end) +
        ui.draft.slice(end + marker.length);
      paint(start - marker.length, end - marker.length);
    } else {
      ui.draft =
        ui.draft.slice(0, start) +
        marker +
        ui.draft.slice(start, end) +
        marker +
        ui.draft.slice(end);
      paint(start + marker.length, end + marker.length);
    }
    remember(lastSel!.end, false);
  };

  const undo = (step: -1 | 1) => {
    const next = historyAt + step;
    if (next < 0 || next >= history.length) return;
    historyAt = next;
    const before = ui.draft;
    ui.draft = history[next].text;
    paint(history[next].caret);
    noteWipe(before);
  };

  // After the browser edits the box: read the text back, then repaint it highlighted.
  // Images an input method put in (a keyboard's clipboard or GIF picker) become attachments.
  const editorChanged = () => {
    const box = editor();
    if (!box || composing) return;
    const images = [...box.querySelectorAll<HTMLImageElement>("img:not([data-cm-editor-emoji])")];
    if (images.length) {
      void Promise.all(
        images.map(async (img, i) => {
          try {
            const blob = await (await fetch(img.src)).blob();
            const ext = (blob.type.split("/")[1] || "png").replace("jpeg", "jpg");
            return new File([blob], `image${i ? `-${i + 1}` : ""}.${ext}`, { type: blob.type });
          } catch {
            return null;
          }
        }),
      ).then((files) => addFiles(files.filter((f): f is File => !!f)));
      images.forEach((img) => img.remove());
    }
    const sel = selectionIn(box);
    const before = ui.draft;
    ui.draft = serialize(box);
    ui.sendError = "";
    const caretAt = Math.min(sel?.end ?? ui.draft.length, ui.draft.length);
    paint(caretAt);
    remember(caretAt, true);
    noteWipe(before);
  };

  const setAside = (open: boolean) => {
    ui.asideOpen = open;
    panel.classList.toggle("aside-open", open);
    panel.querySelector(".gsn-cm-aside-toggle")?.setAttribute("aria-expanded", String(open));
  };

  const fail = (e: unknown) => {
    ui.sendError = (e as Error).message || "That did not go through.";
    schedule();
  };

  // ---- emoji picker ----
  // One floating picker, outside the panel so redraws leave it alone. Opened from the
  // composer it inserts at the caret; opened from a message it toggles a reaction there.

  let pop: HTMLElement | null = null;
  let popFor: string | null = null; // a message id, or "" for the composer
  let stopEmojiCatalog: (() => void) | undefined;
  let caret = 0;

  const closeEmoji = () => {
    if (!pop) return;
    pop.remove();
    pop = popFor = null;
    stopEmojiCatalog?.();
    stopEmojiCatalog = undefined;
    document.removeEventListener("pointerdown", onOutside, true);
    window.removeEventListener("resize", replaceEmoji);
    window.visualViewport?.removeEventListener("resize", replaceEmoji);
    panel.removeEventListener("wheel", holdFeed);
    panel.removeEventListener("touchmove", holdFeed);
  };

  // While the picker is open the feed holds still, so the message it is pinned beside stays put.
  // Listened for on the panel, as a render may swap the feed element out; the picker itself is
  // outside the panel, so its own scrolling is untouched.
  const holdFeed = (e: Event) => {
    if ((e.target as Element | null)?.closest?.(".gsn-cm-feed")) e.preventDefault();
  };

  const onOutside = (e: PointerEvent) => {
    const t = e.target as Element;
    if (pop?.contains(t) || t.closest?.('[data-cm="emoji"], [data-cm-react-open]')) return;
    closeEmoji();
  };

  // Above the opener when it fits, else below; right edges aligned, kept on screen.
  // The window changed size (a phone's keyboard opening or closing, a rotation): follow the
  // opener rather than closing, which on a phone would close the picker as it opens.
  const replaceEmoji = () => {
    if (!pop || popFor === null) return;
    // The add-reaction button it opened from; failing that (the bar re-rendered as a menu, or the
    // pointer left), the message's bar.
    const msg = popFor
      ? panel.querySelector<HTMLElement>(`[data-msg="${CSS.escape(popFor)}"]`)
      : null;
    const opener = popFor
      ? (msg?.querySelector<HTMLElement>(".gsn-cm-acts [data-cm-react-open]") ??
        msg?.querySelector<HTMLElement>(".gsn-cm-acts") ??
        null)
      : panel.querySelector<HTMLElement>('[data-cm="emoji"]');
    if (opener) place(opener.getBoundingClientRect());
    else closeEmoji();
  };

  const place = (box: DOMRect) => {
    if (!pop) return;
    const { width, height } = pop.getBoundingClientRect();
    // Reacting from a message: to the left of the add-reaction button, as Discord does, nudged up
    // a little and held inside the window, so the message itself stays in view.
    if (popFor && box.left - width - 8 >= 8) {
      pop.style.left = `${box.left - width - 8}px`;
      pop.style.top = `${Math.max(8, Math.min(box.top - 32, window.innerHeight - height - 8))}px`;
      return;
    }
    const left = Math.min(box.right - width, window.innerWidth - width - 8);
    const top =
      box.top - height - 8 >= 8
        ? box.top - height - 8
        : Math.min(box.bottom + 8, window.innerHeight - height - 8);
    pop.style.left = `${Math.max(8, left)}px`;
    pop.style.top = `${Math.max(8, top)}px`;
  };

  // ---- a participant's profile: a card beside the aside, as Discord shows one ----
  let unsubscribeProfile: (() => void) | undefined;
  const profileOpener = () =>
    profileFor
      ? panel.querySelector<HTMLElement>(`[data-cm-profile="${CSS.escape(profileFor)}"]`)
      : null;

  // Others: the status the server shows. Me: the one I chose (presence()).
  const PROFILE_STATUS: Record<string, [string, string]> = {
    online: ["Online", "connected"],
    dnd: ["Do not disturb", "dnd"],
    idle: ["Idle", "away"],
  };
  const profileStatus = (id: string, status: string) => {
    if (id === comms.me?.id) return presence();
    const [label, dot] = PROFILE_STATUS[status] ?? ["Offline", "off"];
    return { label, dot };
  };

  const profileHtml = (id: string) => {
    const me = id === comms.me?.id;
    const user = (me ? comms.me : comms.users.get(id)) ?? { id, name: id, status: "" };
    const name = userName(id, user.name);
    const { label, dot } = profileStatus(id, user.status);
    const bio = user.bio?.trim();
    // The rooms they are in that I can see: top-level rooms only, threads belong to them.
    const rooms = [...comms.rooms.values()].filter((r) => !r.parent && r.members.has(id));
    const canMention = !readOnly() && !!editor();
    const handle = !id.startsWith("~");
    return `
      <header>
        <span class="gsn-cm-profile-av">${avatarHtml({ ...user, name })}<span class="gsn-cm-dot ${esc(dot)}" title="${esc(label)}"></span></span>
        <div class="gsn-cm-profile-id">
          <h3><b>${esc(name)}</b>${me ? ' <span class="gsn-cm-you">(you)</span>' : ""}${rolesHtml(id)}</h3>
          ${
            handle
              ? `<p class="gsn-cm-profile-handle"><span>@${esc(id)}</span><button type="button" data-profile="copy" aria-label="Copy @${esc(id)}" title="Copy handle">${icon("copy")}</button></p>`
              : ""
          }
          <p class="gsn-cm-profile-status">${esc(label)}</p>
        </div>
        <button type="button" class="gsn-cm-profile-close" data-profile="close" aria-label="Close profile" title="Close">${icon("close")}</button>
      </header>
      ${bio ? `<div class="gsn-cm-profile-bio">${textHtml(bio)}</div>` : ""}
      ${
        rooms.length
          ? `<p class="gsn-cm-profile-rooms">Member of ${rooms.map((r) => `<b>${wordsHtml(r.title)}</b>`).join(", ")}</p>`
          : ""
      }
      ${
        canMention && handle
          ? `<footer><button type="button" data-profile="mention">${icon("at")}<span>Mention</span></button></footer>`
          : ""
      }`;
  };

  // To the left of the participant it opened from, top edges level, kept on screen; on a
  // narrow screen (no room to the left), under it.
  const placeProfile = () => {
    if (!profile) return;
    const opener = profileOpener();
    if (!opener) return closeProfile();
    const box = opener.getBoundingClientRect();
    const { width, height } = profile.getBoundingClientRect();
    const besideLeft = box.left - width - 16;
    const left = besideLeft >= 8 ? besideLeft : Math.min(box.left, window.innerWidth - width - 8);
    const top =
      besideLeft >= 8
        ? Math.min(box.top - 12, window.innerHeight - height - 8)
        : Math.min(box.bottom + 8, window.innerHeight - height - 8);
    profile.style.left = `${Math.max(8, left)}px`;
    profile.style.top = `${Math.max(8, top)}px`;
  };

  const fillProfile = () => {
    if (!profile) return;
    const html = profileHtml(profileFor);
    if (profile.dataset.html === html) return;
    profile.dataset.html = html;
    const focused = (document.activeElement as HTMLElement | null)?.dataset.profile;
    profile.innerHTML = html;
    if (focused) profile.querySelector<HTMLElement>(`[data-profile="${focused}"]`)?.focus();
    placeProfile();
  };

  const onProfileOutside = (e: PointerEvent) => {
    const t = e.target as Element;
    if (profile?.contains(t) || t.closest?.("[data-cm-profile]")) return;
    closeProfile();
  };
  const onProfileKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !profile) return;
    e.preventDefault();
    e.stopPropagation();
    closeProfile(true);
  };

  function closeProfile(restoreFocus = false) {
    if (!profile) return;
    const opener = profileOpener();
    profile.remove();
    profile = null;
    profileFor = "";
    unsubscribeProfile?.();
    unsubscribeProfile = undefined;
    document.removeEventListener("pointerdown", onProfileOutside, true);
    document.removeEventListener("keydown", onProfileKey, true);
    window.removeEventListener("resize", placeProfile);
    opener?.setAttribute("aria-expanded", "false");
    if (restoreFocus) opener?.focus({ preventScroll: true });
  }

  // Writes "@user_id " into the composer where the caret was, and goes back to it.
  const mentionUser = (id: string) => {
    const ed = editor();
    if (!ed) return;
    const at = Math.min(selectionIn(ed)?.end ?? lastSel?.end ?? ui.draft.length, ui.draft.length);
    const before = ui.draft.slice(0, at);
    const after = ui.draft.slice(at);
    const text = `${before && !/\s$/.test(before) ? " " : ""}@${id}${after.startsWith(" ") ? "" : " "}`;
    ui.draft = before + text + after;
    closeProfile();
    renderPanel();
    const box = editor();
    box?.focus({ preventScroll: true });
    const caret = at + text.length + (after.startsWith(" ") ? 1 : 0);
    if (box) paint(caret);
    remember(caret, false);
  };

  const toggleProfile = (id: string) => {
    const same = profileFor === id;
    closeProfile();
    if (same) return;
    profileFor = id;
    const el = document.createElement("div");
    el.className = "gsn-cm-profile";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", `Profile of ${userName(id)}`);
    el.tabIndex = -1;
    profile = el;
    (panel.closest("#gsn-app") ?? document.body).append(el);
    fillProfile();
    profileOpener()?.setAttribute("aria-expanded", "true");
    el.addEventListener("click", (e) => {
      const action = (e.target as Element).closest<HTMLElement>("[data-profile]")?.dataset.profile;
      if (action === "close") closeProfile(true);
      else if (action === "mention") mentionUser(profileFor);
      else if (action === "copy") {
        const button = (e.target as Element).closest<HTMLElement>("[data-profile]")!;
        void navigator.clipboard?.writeText(`@${profileFor}`).then(() => {
          button.title = "Copied";
          button.classList.add("copied");
          window.setTimeout(() => {
            button.title = "Copy handle";
            button.classList.remove("copied");
          }, 1200);
        });
      }
    });
    // Status, avatar or bio may change while it is open; the aside re-renders under it.
    unsubscribeProfile = comms.subscribe(() => requestAnimationFrame(fillProfile));
    document.addEventListener("pointerdown", onProfileOutside, true);
    document.addEventListener("keydown", onProfileKey, true);
    window.addEventListener("resize", placeProfile);
    el.focus({ preventScroll: true });
  };

  const pickEmoji = (emoji: string) => {
    const target = popFor;
    closeEmoji();
    if (target === null || !emoji) return;
    if (target) {
      toggleMessageReaction(target, emoji);
      return;
    }
    const at = Math.min(caret, ui.draft.length);
    const next = spliceDraft(ui.draft, at, at, emoji);
    ui.draft = next.draft;
    renderPanel();
    const box = editor();
    box?.focus({ preventScroll: true });
    if (box) paint(next.at);
    remember(next.at, false);
  };

  const toggleEmoji = (opener: HTMLElement, target: string) => {
    const same = popFor === target;
    closeEmoji();
    if (same) return;
    const ed = editor();
    caret = (ed && selectionIn(ed)?.end) ?? lastSel?.end ?? ui.draft.length;
    popFor = target;
    // The add-reaction face winks as the picker opens, and is back to itself 0.8s on, open or
    // not (gsn-comms-face.ts).
    const face = opener.querySelector<SVGSVGElement>("svg.gsn-cm-face");
    if (face) {
      morphFace(face, true);
      window.setTimeout(() => morphFace(face, false), 800);
    }
    const box = opener.getBoundingClientRect();
    const msg = target ? comms.findMessage(target) : undefined;
    const excerpt = (msg?.text ?? "").replace(LINKS, (all, slug, alias) => alias ?? slug ?? all);
    const el = document.createElement("div");
    el.className = "gsn-cm-emoji-pop";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", msg ? "React with an emoji" : "Insert an emoji");
    el.innerHTML = `<div class="gsn-cm-emoji-zoom">${
      msg
        ? `<p class="gsn-cm-emoji-head">React to <b>${esc(userName(msg.from.id, msg.from.name))}</b> <span>“${esc(excerpt.slice(0, 80))}”</span></p>`
        : ""
    }
    <div class="gsn-cm-emoji-body">
      <div class="gsn-cm-emoji-standard"><p class="gsn-cm-quiet">Loading emoji…</p></div>
    </div>
    <p class="gsn-cm-emoji-foot" aria-hidden="true"><span class="gsn-cm-emoji-foot-glyph"></span><span class="gsn-cm-emoji-foot-code"></span></p></div>`;
    const standard = el.querySelector<HTMLElement>(".gsn-cm-emoji-standard")!;
    let libraryPicker: (HTMLElement & { customEmoji?: unknown }) | undefined;
    // The server's emoji, handed to the picker as its own sections (grouped by category) that
    // its search finds by name and tag alongside the standard set; a pick comes back as detail.name, i.e. the key without colons.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const feedCustom = () => {
      if (!libraryPicker) return;
      libraryPicker.customEmoji = [...comms.emoji]
        .filter(([, e]) => !e.hidden)
        .map(([key, e]) => {
          const name = key.slice(1, -1);
          return {
            name,
            shortcodes: [name, ...e.tags],
            url: still && e.staticUrl ? e.staticUrl : e.url,
            category: e.category || "Server",
          };
        });
    };
    let fedCatalog: typeof comms.emoji | undefined;
    const server = comms.server;
    const refreshCatalog = () => {
      if (comms.server !== server) return closeEmoji();
      if (fedCatalog === comms.emoji) return;
      fedCatalog = comms.emoji;
      feedCustom();
    };
    el.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      closeEmoji();
      if (!target) focusComposer();
      else {
        const trigger = opener.isConnected
          ? opener
          : panel.querySelector<HTMLElement>(`[data-cm-react-open="${CSS.escape(target)}"]`);
        trigger?.focus({ preventScroll: true });
      }
    });
    (panel.closest("#gsn-app") ?? document.body).append(el);
    pop = el;
    stopEmojiCatalog = comms.subscribe(refreshCatalog);
    place(box);
    document.addEventListener("pointerdown", onOutside, true);
    panel.addEventListener("wheel", holdFeed, { passive: false });
    panel.addEventListener("touchmove", holdFeed, { passive: false });
    window.addEventListener("resize", replaceEmoji);
    window.visualViewport?.addEventListener("resize", replaceEmoji);
    loadPicker()
      .then(() => {
        if (pop !== el) return;
        const picker = document.createElement("emoji-picker");
        picker.setAttribute("data-source", PICKER_DATA);
        libraryPicker = picker;
        fedCatalog = comms.emoji;
        feedCustom();
        picker.addEventListener("emoji-click", (e) => {
          const d = (e as CustomEvent<{ unicode?: string; name?: string }>).detail;
          pickEmoji(d.unicode ?? (d.name ? `:${d.name}:` : ""));
        });
        standard.replaceChildren(picker);
        useEmojiCategoryRail(picker, msg ? "Find the perfect reaction" : "Find the perfect emoji");
        showEmojiShortcodes(picker, el.querySelector<HTMLElement>(".gsn-cm-emoji-foot")!);
        rememberEmojiTab(picker);
        place(box);
        // Search takes the focus with a keyboard at hand; on a touch screen that would raise
        // the on-screen keyboard over the picker, so the grid shows and search waits for a tap.
        if (!coarse())
          requestAnimationFrame(() => {
            if (pop === el) picker.shadowRoot?.querySelector<HTMLInputElement>("input")?.focus();
          });
      })
      .catch(() => {
        const note = standard.querySelector(".gsn-cm-quiet");
        if (note) note.textContent = "Could not load the emoji picker.";
      });
  };

  // ---- message menu ----

  // A link to one message: the Chat page, with the room and message in the hash.
  const messageLink = (m: Message) =>
    new URL(
      `${href("chat")}#m/${encodeURIComponent(m.room)}/${encodeURIComponent(m.id)}`,
      window.location.origin,
    ).href;

  let copiedTimer = 0;
  // The async Clipboard API exists only in secure contexts (https, localhost); a page
  // opened over plain http on a LAN address falls back to a selection and execCommand.
  const writeClipboard = async (text: string) => {
    if (window.isSecureContext && navigator.clipboard) return navigator.clipboard.writeText(text);
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    document.body.append(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const done = document.execCommand("copy");
    area.remove();
    if (!done) throw new Error("copy refused");
  };

  const copy = (text: string, key: string) => {
    void writeClipboard(text)
      .then(() => {
        const id = key.slice(key.indexOf(":") + 1);
        ui.copied = key;
        swapActs(id);
        clearTimeout(copiedTimer);
        copiedTimer = window.setTimeout(() => {
          ui.copied = "";
          ui.moreFor = "";
          swapActs(id);
        }, 900);
      })
      .catch(() => fail(new Error("Could not copy to the clipboard.")));
  };

  const copyCode = async (button: HTMLElement) => {
    const code = button.closest(".md-code-block")?.querySelector(".md-pre > code");
    const status = button.parentElement?.querySelector<HTMLElement>(".md-copy-status");
    if (!code || !status) return;
    try {
      await writeClipboard(code.textContent ?? "");
    } catch {
      fail(new Error("Could not copy to the clipboard."));
      return;
    }
    if (!button.isConnected) return;

    for (const animation of status.getAnimations()) animation.cancel();
    button.dataset.copied = "";
    status.textContent = "Copied";
    const lift = matchMedia("(prefers-reduced-motion: reduce)").matches ? "0 0" : "0 -16px";
    // The tooltip fades in the first 780ms of the three-second check state.
    const feedback = status.animate(
      [
        { opacity: 1, translate: "0 0", offset: 0 },
        { opacity: 1, translate: "0 0", offset: 0.06, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        { opacity: 0, translate: lift, offset: 0.26 },
        { opacity: 0, translate: lift, offset: 1 },
      ],
      3000,
    );
    feedback.onfinish = () => {
      delete button.dataset.copied;
      status.textContent = "";
    };
  };

  // Clicking anywhere outside the opened-out menu closes it.
  const onDocDown = (e: PointerEvent) => {
    if (ui.roomMenu && !(e.target as Element).closest?.(".gsn-cm-room-more")) closeRoomMenu();
    if (ui.select?.menu && !(e.target as Element).closest?.(".gsn-cm-sel-pop")) {
      // In place: a redraw would replace what is being pressed before its click.
      ui.select.menu = false;
      panel.querySelector(".gsn-cm-sel-menu")?.remove();
      panel.querySelector('[data-cm="sel-menu"]')?.setAttribute("aria-expanded", "false");
    }
    if (!ui.moreFor) return;
    if ((e.target as Element).closest?.(".gsn-cm-acts.open, [data-cm-more]")) return;
    const id = ui.moreFor;
    ui.moreFor = "";
    swapActs(id);
  };

  const readHash = () => {
    const r = /^#(r|threads|forum|item)\/([^/]+)$/.exec(window.location.hash);
    const m = /^#m\/([^/]+)\/([^/]+)$/.exec(window.location.hash);
    try {
      if (r) {
        pendingRoom = decodeURIComponent(r[2]);
        // #threads/… is an old link to a view that is now the forum.
        ui.view = r[1] === "r" ? "chat" : r[1] === "item" ? "item" : "forum";
        ui.jump = null;
      } else if (m) {
        pendingRoom = "";
        ui.view = "chat";
        ui.jump = { room: decodeURIComponent(m[1]), id: decodeURIComponent(m[2]), tries: 0 };
      } else return;
    } catch {
      return;
    }
    endEdit();
    ui.moreFor = "";
    schedule();
  };

  // ---- events ----

  // The header's "…" menu and what it does.
  const roomAction = (cm: string, t: HTMLElement) => {
    const room = lineRoom();
    if (!room) return;
    switch (cm) {
      case "room-menu":
        ui.roomMenu = ui.roomMenu ? "" : "open";
        renderPanel();
        panel
          .querySelector<HTMLElement>(".gsn-cm-room-menu button")
          ?.focus({ preventScroll: true });
        return;
      case "room-menu-back":
        ui.roomMenu = "open";
        renderPanel();
        panel
          .querySelector<HTMLElement>('.gsn-cm-room-menu [data-cm="mute-menu"]')
          ?.focus({ preventScroll: true });
        return;
      case "search":
        // Search reads the chat's loaded history: from the forum, go to the chat first.
        if (ui.view !== "chat") openRoomView("chat");
        return openSearch();
      case "shortcuts":
        ui.roomMenu = "";
        renderPanel();
        openShortcuts();
        return;
      case "room-link":
        void writeClipboard(roomLink(room))
          .then(() => {
            ui.copied = `room:${room.id}`;
            renderPanel();
            clearTimeout(copiedTimer);
            copiedTimer = window.setTimeout(() => {
              ui.copied = "";
              ui.roomMenu = "";
              renderPanel();
            }, 900);
          })
          .catch(() => fail(new Error("Could not copy to the clipboard.")));
        return;
      case "mute-menu":
        ui.roomMenu = "mute";
        renderPanel();
        panel
          .querySelector<HTMLElement>('.gsn-cm-room-menu [data-cm="mute"]')
          ?.focus({ preventScroll: true });
        return;
      case "mute": {
        const min = Number(t.dataset.min);
        setMute(room.id, min === -1 ? -1 : Date.now() + min * 60_000);
        ui.roomMenu = "";
        render();
        return;
      }
      case "unmute":
        setMute(room.id, 0);
        ui.roomMenu = "";
        render();
        return;
      case "edit-room":
        ui.roomMenu = "";
        renderPanel();
        openEditRoom(room);
        return;
      case "leave-ask":
        ui.roomMenu = "leave";
        renderPanel();
        panel
          .querySelector<HTMLElement>('.gsn-cm-room-menu [data-cm="leave"]')
          ?.focus({ preventScroll: true });
        return;
      case "leave": {
        ui.roomMenu = "";
        const parent = room.parent && comms.rooms.has(room.parent) ? room.parent : "";
        comms
          .leaveRoom(room.id)
          .then(() => {
            // Out of a thread: back to its room. Out of a room: to another joined one (a
            // room in view is joined again, so it does not stay open).
            if (parent) ui.timeline = parent;
            else {
              const next = topRooms().find((r) => r.joined && r.id !== room.id);
              ui.room = next?.id ?? "";
              ui.timeline = next?.id ?? "";
            }
            render();
          })
          .catch(fail);
        render();
        return;
      }
    }
  };

  // The selection bar's buttons.
  const selectAction = (cm: string, t: HTMLElement) => {
    const sel = ui.select;
    if (!sel || sel.moving) return;
    switch (cm) {
      case "sel-cancel":
        return endSelect();
      case "sel-between":
        for (const id of spanOf(pickOrder(), sel.ids)) sel.ids.add(id);
        return redrawSelection();
      case "sel-copy":
        return copySelection(sel);
      case "sel-menu":
        sel.menu = !sel.menu;
        redrawSelection();
        if (sel.menu)
          panel
            .querySelector<HTMLElement>(".gsn-cm-sel-menu button")
            ?.focus({ preventScroll: true });
        return;
      case "sel-move":
        return void moveSelection(
          sel,
          pickedMessages(sel).map((m) => m.id),
          t.dataset.room ?? "",
        );
      case "sel-new":
        return openSelectThread(sel);
    }
  };

  const onClick = (e: MouseEvent) => {
    const row = picks(e);
    if (row) {
      e.preventDefault();
      e.stopPropagation();
      pick(row.dataset.msg ?? "", e.shiftKey);
      return;
    }
    const navigation = (e.target as Element | null)?.closest<HTMLElement>(
      "[data-room-view], [data-cm-topic]",
    );
    if (navigation) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      // Handled here, history entry and all: kept from Quartz's router (spa.inline.ts), which
      // would push the same #… address a second time, so Back would seem to do nothing.
      e.preventDefault();
      e.stopPropagation();
      if (navigation.dataset.roomView) openRoomView(navigation.dataset.roomView as RoomView);
      else if (navigation.dataset.cmTopic) {
        const id = navigation.dataset.cmTopic;
        if (comms.rooms.has(id)) openItem(id);
      }
      return;
    }
    // A posted image opens in the lightbox; a modified click still follows the link (new tab,
    // and Shift to select the message). Kept from Quartz's router too: it ignores
    // preventDefault, and would load the same-origin /files/… address over the page.
    const shot = (e.target as Element | null)?.closest<HTMLAnchorElement>("a.gsn-cm-shot");
    if (shot && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      const img = shot.querySelector("img");
      e.preventDefault();
      e.stopPropagation();
      viewImage(shot.href, img?.alt || shot.title, shot);
      return;
    }
    // Any other link out of a message (files, link cards) opens in its new tab as the browser
    // does: Quartz's router reads target="_blank" off the clicked element only, so a click on
    // a link's text or icon would load a same-origin /files/… address over the page instead.
    if ((e.target as Element | null)?.closest('a[target="_blank"]')) e.stopPropagation();
    const t = (e.target as Element | null)?.closest<HTMLElement>(
      "[data-cm], [data-cm-room], [data-cm-thread], [data-cm-reply], [data-cm-thread-from], [data-cm-react], [data-cm-react-open], [data-cm-att-remove], [data-cm-link-remove], [data-cm-att-rename], [data-cm-att-view], [data-cm-yt], [data-cm-term], [data-cm-more], [data-cm-select], [data-cm-pick-from], [data-cm-link], [data-cm-add], [data-cm-pick], [data-cm-copy], [data-cm-delete], [data-cm-edit], [data-cm-goto], [data-cm-found], [data-cm-notice-dismiss], [data-cm-profile], [data-cm-embed-remove]",
    );
    if (!t || t.getAttribute("aria-disabled") === "true") return;
    const d = t.dataset;
    if (d.cm?.startsWith("sel-")) {
      selectAction(d.cm, t);
      return;
    }
    if (d.cmPickFrom) {
      startSelect(d.cmPickFrom);
      return;
    }
    if (d.cm === "toggle-code") {
      const block = t.closest<HTMLElement>(".md-code-block");
      if (!block) return;
      const open = block.toggleAttribute("data-collapsed");
      t.setAttribute("aria-expanded", String(!open));
      t.setAttribute("aria-label", open ? "Expand code" : "Collapse code");
      return;
    }
    if (d.cm === "download-code") {
      const code = t.closest(".md-code-block")?.querySelector<HTMLElement>(".md-pre > code");
      if (!code) return;
      const file = new Blob([code.textContent ?? ""], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = codeFileName(code.dataset.codeLanguage);
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      return;
    }
    if (d.cm === "copy-code") {
      void copyCode(t);
      return;
    }
    if (d.cm === "new-inquiry") {
      const room = comms.rooms.get(ui.room);
      if (room) openNewInquiry(room);
      return;
    }
    if (d.cm === "restore-draft") {
      restoreDraft();
      return;
    }
    if (d.cm === "restore-dismiss") {
      ui.cleared = null;
      syncRestore();
      focusComposer();
      return;
    }
    if (d.cm === "present") {
      jumpToPresent();
      return;
    }
    if (d.cm === "thread-back") {
      if (!ui.room) return;
      window.history.pushState(window.history.state, "", `#r/${encodeURIComponent(ui.room)}`);
      openTimeline(ui.room, false);
      return;
    }
    if (d.cm === "item-vote") {
      comms.voteMessage(d.id ?? "", d.vote === "-1" ? -1 : 1).catch((err: Error) => {
        t.title = err.message || "That vote did not go through.";
      });
      return;
    }
    if (d.cm === "item-fold") {
      const id = d.id ?? "";
      if (!ui.itemFolded.delete(id)) ui.itemFolded.add(id);
      renderPanel();
      return;
    }
    if (d.cm === "item-reply") {
      ui.itemReply = d.id ?? "";
      ui.itemEdit = "";
      ui.itemError = "";
      renderPanel();
      panel
        .querySelector<HTMLTextAreaElement>(
          `textarea[name="item-reply:${CSS.escape(ui.itemReply)}"]`,
        )
        ?.focus();
      return;
    }
    if (d.cm === "item-edit") {
      ui.itemEdit = d.id ?? "";
      ui.itemReply = "";
      ui.itemError = "";
      renderPanel();
      const box = panel.querySelector<HTMLTextAreaElement>(
        `textarea[name="item-edit:${CSS.escape(ui.itemEdit)}"]`,
      );
      box?.focus();
      box?.setSelectionRange(box.value.length, box.value.length);
      return;
    }
    if (d.cm === "item-edit-cancel") {
      closeItemEdit();
      return;
    }
    if (d.cm === "item-save") {
      const id = d.id ?? "";
      const m = comms.findMessage(id);
      const text = (ui.itemDrafts.get(`edit:${id}`) ?? m?.text ?? "").trim();
      if (!m || t.getAttribute("aria-busy") === "true") return;
      if (!text && !m.embeds.length) {
        ui.itemError = "A comment needs some text. To remove it, use Delete in its menu.";
        renderPanel();
        return;
      }
      if (text === m.text.trim()) {
        closeItemEdit();
        return;
      }
      t.setAttribute("aria-busy", "true");
      ui.itemError = "";
      comms
        .editMessage(id, text)
        .then(() => {
          ui.itemDrafts.delete(`edit:${id}`);
          if (ui.itemEdit === id) closeItemEdit();
          else renderPanel();
        })
        .catch((err: Error) => {
          ui.itemEdit = id;
          ui.itemError = `Couldn't save that edit: ${err?.message || "the server refused"}`;
          renderPanel();
        });
      return;
    }
    if (d.cm === "item-cancel") {
      const id = ui.itemReply;
      ui.itemReply = "";
      ui.itemError = "";
      renderPanel();
      panel
        .querySelector<HTMLElement>(`[data-cm-fk="reply:${CSS.escape(id)}"]`)
        ?.focus({ preventScroll: true });
      return;
    }
    if (d.cm === "item-goto") {
      const row = panel.querySelector<HTMLElement>(`[data-cm-item="${CSS.escape(d.id ?? "")}"]`);
      row?.scrollIntoView({ block: "start", behavior: "smooth" });
      row?.querySelector<HTMLElement>(".gsn-cm-item-fold")?.focus({ preventScroll: true });
      return;
    }
    if (d.cm === "item-send") {
      const to = d.id ?? "";
      const text = (ui.itemDrafts.get(to) ?? "").trim();
      const line = ui.timeline;
      if (!text || t.getAttribute("aria-busy") === "true") return;
      t.setAttribute("aria-busy", "true");
      ui.itemError = "";
      comms
        .send(line, text, to || undefined)
        .then(() => {
          ui.itemDrafts.delete(to);
          if (ui.itemReply === to) ui.itemReply = "";
          renderPanel();
        })
        .catch((err: Error) => {
          ui.itemReply = to;
          ui.itemError = err.message || "That comment did not go through.";
          renderPanel();
        });
      return;
    }
    if (d.cm === "comment-sort") {
      ui.commentSort = d.sort as CommentSort;
      renderPanel();
      panel
        .querySelector<HTMLElement>(`[data-cm-fk="comment-sort:${CSS.escape(ui.commentSort)}"]`)
        ?.focus({ preventScroll: true });
      return;
    }
    if (d.cm === "forum-sort") {
      ui.forumSort = d.sort as ForumSort;
      // From an inquiry's page, the order is the forum's: back to its list.
      if (ui.view === "item") openForum(ui.room);
      else renderPanel();
      return;
    }
    if (d.cm === "forum-vote") {
      comms.toggleVote(d.room ?? "", d.vote === "-1" ? -1 : 1).catch((err: Error) => {
        t.title = err.message || "That vote did not go through.";
      });
      return;
    }
    if (d.cm === "forum-pin") {
      const saved = savedInquiries();
      const entry = `pin:${d.room}`;
      if (!saved.delete(entry)) saved.add(entry);
      try {
        localStorage.setItem(inquiryKey(), JSON.stringify([...saved]));
      } catch {
        // Storage is unavailable: the choice lasts only for this visit.
      }
      render();
      return;
    }
    // A choice from the opened-out menu closes it (the copies say "Copied" first).
    if (ui.moreFor && t.closest(".gsn-cm-acts.open") && !d.cmCopy && !d.cmLink && !d.cmDelete)
      ui.moreFor = "";
    if (!d.cmDelete) ui.confirmDelete = "";
    if (
      (d.cm && d.cm.startsWith("room-menu")) ||
      [
        "search",
        "shortcuts",
        "room-link",
        "mute-menu",
        "mute",
        "unmute",
        "edit-room",
        "leave-ask",
        "leave",
      ].includes(d.cm ?? "")
    ) {
      roomAction(d.cm!, t);
      return;
    }
    if (d.cmFound) {
      ui.jump = { room: ui.timeline, id: d.cmFound, tries: 0 };
      schedule();
      return;
    }
    if (d.cm === "desc") {
      ui.descOpen = !ui.descOpen;
      renderPanel();
      return;
    }
    if (d.cm === "search-close") {
      ui.search = null;
      renderPanel();
      focusComposer();
      return;
    }
    if (d.cm === "search-older") {
      void comms.loadOlder(ui.timeline);
      return;
    }
    if (d.cmGoto) {
      // Follow the link here (whatever host it was copied on) without a page load.
      e.preventDefault();
      e.stopPropagation();
      // Going to a message: no longer following the end after "Jump to present".
      stopFollowingEnd?.();
      // A room link (no data-id) opens the room, as #r/… does (readHash).
      const hash =
        d.id === undefined
          ? `#r/${encodeURIComponent(d.cmGoto)}`
          : `#m/${encodeURIComponent(d.cmGoto)}/${encodeURIComponent(d.id)}`;
      if (window.location.hash !== hash) window.history.pushState(window.history.state, "", hash);
      ui.view = "chat";
      if (d.id === undefined) {
        ui.jump = null;
        pendingRoom = d.cmGoto;
      } else ui.jump = { room: d.cmGoto, id: d.id, tries: 0, glide: true };
      ui.asideOpen = false;
      schedule();
    } else if (d.cm === "toggle-room" && d.room) {
      const room = comms.rooms.get(d.room);
      if (!room) return;
      const key = roomKey(d.room);
      const selector = `[data-cm="toggle-room"][data-room="${CSS.escape(d.room)}"]`;
      if (d.room !== ui.room) {
        ui.adding = "";
        openTimeline(d.room, false);
        const button = side.querySelector<HTMLElement>(selector);
        if (button) {
          setRoomReveal(room, button, false);
          // Commit the closed layout before opening a newly mounted panel.
          button.closest(".gsn-cm-room")?.getBoundingClientRect();
          setRoomReveal(room, button, true);
          button.focus();
        }
      } else {
        const open = collapsedRooms.delete(key);
        if (!open) collapsedRooms.add(key);
        setRoomReveal(room, t, open);
        t.focus();
      }
    } else if (d.cmRoom || d.cmThread) {
      if (d.cmRoom && d.cmRoom !== ui.room) ui.adding = "";
      // Reading the forum (or an inquiry's page): another room opens on its forum, and an
      // inquiry on its page, so the view last chosen stays.
      if (ui.view !== "chat") {
        if (d.cmThread) openItem(d.cmThread);
        else openForum(d.cmRoom!);
      } else openTimeline(d.cmRoom ?? d.cmThread!);
    } else if (d.cmReply) {
      ui.replyTo = d.cmReply;
      render();
      focusComposer();
    } else if (d.cmThreadFrom) {
      const m = comms.findMessage(d.cmThreadFrom);
      const room = comms.rooms.get(ui.room);
      if (!m || !room) return;
      comms
        .createRoom(threadTitle(m.text), room.id, m.id)
        .then((id) => {
          ui.timeline = id;
          ui.replyTo = m.id;
          render();
          focusComposer();
        })
        .catch(fail);
    } else if (d.cmMore) {
      const was = ui.moreFor;
      ui.moreFor = was === d.cmMore ? "" : d.cmMore;
      if (was && was !== d.cmMore) swapActs(was);
      swapActs(d.cmMore);
      panel.querySelector<HTMLElement>(".gsn-cm-acts.open button")?.focus({ preventScroll: true });
    } else if (d.cmEdit) {
      ui.moreFor = "";
      startEdit(d.cmEdit);
    } else if (d.cm === "cancel-edit") {
      endEdit();
      render();
      focusComposer();
    } else if (d.cmEmbedRemove) {
      const id = d.cmEmbedRemove;
      const m = comms.findMessage(id);
      comms.removeEmbed(id, d.embed ?? "").catch((err: Error) => {
        if (m)
          comms.notice(
            m.room,
            `Couldn't remove that embed: ${err?.message || "the server refused"}`,
          );
      });
    } else if (d.cmDelete) {
      // The first press asks; the second deletes.
      const id = d.cmDelete;
      if (ui.confirmDelete !== id) {
        ui.confirmDelete = id;
        swapActs(id);
        panel
          .querySelector<HTMLElement>(`[data-cm-delete="${CSS.escape(id)}"]`)
          ?.focus({ preventScroll: true });
        return;
      }
      const m = comms.findMessage(id);
      ui.confirmDelete = "";
      ui.moreFor = "";
      swapActs(id);
      comms.deleteMessage(id).catch((err: Error) => {
        if (m)
          comms.notice(
            m.room,
            `Couldn't delete that message: ${err?.message || "the server refused"}`,
          );
      });
    } else if (d.cmCopy) {
      const m = comms.findMessage(d.cmCopy);
      if (m) copy(m.text, `text:${m.id}`);
    } else if (d.cmLink) {
      const m = comms.findMessage(d.cmLink);
      if (m) copy(messageLink(m), `link:${m.id}`);
    } else if (d.cmSelect) {
      renderPanel();
      const text = panel.querySelector(`[data-msg="${CSS.escape(d.cmSelect)}"] .gsn-cm-text`);
      if (text) {
        const range = document.createRange();
        range.selectNodeContents(text);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    } else if (d.cmReact) {
      toggleMessageReaction(d.cmReact, d.emoji ?? "");
    } else if (d.cmReactOpen) {
      if (!t.isConnected || t.closest(".gsn-cm-acts.open")) renderPanel();
      const anchor = t.isConnected
        ? t
        : (panel.querySelector<HTMLElement>(
            `[data-cm-react-open="${CSS.escape(d.cmReactOpen)}"]`,
          ) ?? t);
      toggleEmoji(anchor, d.cmReactOpen);
    } else if (d.cmPick) {
      ui.picker = false;
      ui.pickerQuery = "";
      ui.draft = `${ui.draft}${ui.draft && !ui.draft.endsWith(" ") ? " " : ""}[[${d.cmPick}]] `;
      render();
      focusComposer();
    } else if (d.cmAdd) {
      const room = d.cmAdd === "thread" ? d.room : undefined;
      const switchingRooms = room !== undefined && room !== ui.room;
      ui.adding = !switchingRooms && ui.adding === d.cmAdd ? "" : (d.cmAdd as "room" | "thread");
      ui.addDraft = "";
      if (switchingRooms) openTimeline(room, false);
      else {
        if (room && ui.adding) collapsedRooms.delete(roomKey(room));
        render();
      }
      const input = side.querySelector<HTMLInputElement>(".gsn-cm-adder input");
      // Only the click that opens it draws the rail in; later renders show it already there.
      input?.closest(".gsn-cm-adder")?.classList.add("opening");
      const action = `[data-cm-add="${CSS.escape(d.cmAdd)}"]`;
      const toggle = side.querySelector<HTMLButtonElement>(
        room ? action + `[data-room="${CSS.escape(room)}"]` : action,
      );
      (input ?? toggle)?.focus();
    } else if (d.cm === "inquiry-index") {
      const room = comms.rooms.get(ui.room);
      if (room) openInquiryIndex(room);
    } else if (d.cm === "kick-ask") {
      const room = comms.rooms.get(d.room ?? "");
      if (room && d.user) openKick(room, d.user);
    } else if (d.cm === "people-more") {
      ui.peopleMore = !ui.peopleMore;
      renderPanel();
    } else if (d.cm === "emoji") {
      ui.picker = false;
      renderPanel();
      toggleEmoji(panel.querySelector<HTMLElement>('[data-cm="emoji"]') ?? t, "");
    } else if (d.cm === "picker") {
      // The picker opens over the composer, which a selection's bar stands in for.
      ui.select = null;
      ui.picker = !ui.picker;
      closeEmoji();
      render();
      panel.querySelector<HTMLInputElement>("[data-cm-picker-q]")?.focus();
    } else if (d.cmProfile) {
      toggleProfile(d.cmProfile);
    } else if (d.cmNoticeDismiss) {
      comms.dismissNotice(d.cmNoticeDismiss);
      focusComposer();
    } else if (d.cm === "cancel-reply") {
      ui.replyTo = "";
      renderPanel();
      focusComposer();
    } else if (d.cm === "attach") {
      panel.querySelector<HTMLInputElement>("[data-cm-files]")?.click();
    } else if (d.cmLinkRemove) {
      dismissedLinks.add(d.cmLinkRemove);
      renderDraftPreviews();
      focusComposer();
    } else if (d.cmAttRemove) {
      const a = ui.files.find((f) => f.key === d.cmAttRemove);
      if (a?.preview) URL.revokeObjectURL(a.preview);
      ui.files = ui.files.filter((f) => f !== a);
      renderPanel();
      focusComposer();
    } else if (d.cmTerm === "copy") {
      void copyTerminal(d.key ?? "", panel).then((ok) => {
        t.classList.toggle("done", ok);
        t.title = ok ? "Copied" : "Nothing to copy";
        window.setTimeout(() => {
          t.classList.remove("done");
          t.title = "Copy";
        }, 1200);
      });
    } else if (d.cmTerm === "expand") {
      expandTerminal(d.key ?? "", d.title ?? "", icon("close"));
    } else if (d.cmTerm === "fold") {
      // In place: only the card's class flips, so the screen keeps what it shows.
      const key = d.key ?? "";
      const closed = !closedTerms.has(key);
      if (closed) closedTerms.add(key);
      else closedTerms.delete(key);
      const card = t.closest<HTMLElement>(".gsn-cm-term");
      const label = closed ? "Show the output" : "Hide the output";
      t.setAttribute("aria-expanded", String(!closed));
      t.setAttribute("aria-label", label);
      t.title = label;
      if (card) foldTerminal(card, closed);
    } else if (d.cmYt) {
      playVideo(t);
    } else if (d.cmAttView) {
      const a = ui.files.find((f) => f.key === d.cmAttView);
      if (a?.preview) viewImage(a.preview, a.name);
    } else if (d.cmAttRename) {
      ui.renaming = d.cmAttRename;
      renderPanel();
      const input = panel.querySelector<HTMLInputElement>('input[name="att-name"]');
      input?.focus();
      // Select the name, not its extension.
      const dot = input?.value.lastIndexOf(".") ?? -1;
      input?.setSelectionRange(0, dot > 0 ? dot : input.value.length);
    } else if (d.cm === "aside" || d.cm === "aside-close") {
      // Only a class flips, so the drawer slides (a redraw keeps it where it is).
      setAside(d.cm === "aside" ? !ui.asideOpen : false);
    } else if (d.cm === "settings") {
      openSettings();
    } else if (d.cm === "signin") {
      openSignIn();
    }
  };

  // Files from the paperclip, a paste, or a drop join the composer's tray.
  let fileSeq = 0;
  const addFiles = (list: Iterable<File>) => {
    const added: string[] = [];
    for (const file of list) {
      if (ui.files.length >= MAX_ATTACHMENTS) {
        ui.sendError = `At most ${MAX_ATTACHMENTS} files in one message.`;
        break;
      }
      // Clipboard images arrive as "image.png"; keep that, as other clients do.
      const name =
        file.name || `pasted.${(file.type.split("/")[1] || "bin").replace("jpeg", "jpg")}`;
      ui.files.push({
        key: `f${++fileSeq}`,
        file,
        name,
        preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      });
      added.push(name);
    }
    const total = ui.files.reduce((n, a) => n + a.file.size, 0);
    if (total > MAX_UPLOAD)
      ui.sendError = `Files over ${fileSize(MAX_UPLOAD)} in one message may be refused.`;
    if (added.length) {
      renderPanel();
      focusComposer();
    }
  };

  const onPaste = (e: ClipboardEvent) => {
    const target = e.target as HTMLElement;
    if (!target.closest?.(".gsn-cm-composer")) return;
    const files = [...(e.clipboardData?.files ?? [])];
    if (files.length) {
      // A copied image often comes with markup or a URL as text too; the image is what was meant.
      e.preventDefault();
      addFiles(files);
      return;
    }
    // Into the editor, only ever plain text (pasted markup would bring its own styling).
    if (target.closest?.("[data-cm-editor]")) {
      e.preventDefault();
      const text = (e.clipboardData?.getData("text/plain") ?? "").replace(/\r\n?/g, "\n");
      if (text) insertText(text);
    }
  };

  const onDrag = (e: DragEvent) => {
    const composer = (e.target as HTMLElement).closest?.(".gsn-cm-composer");
    if (!composer || !e.dataTransfer?.types.includes("Files")) return;
    e.preventDefault();
    composer.classList.toggle("dropping", e.type === "dragover");
    if (e.type === "drop") addFiles([...e.dataTransfer.files]);
  };

  const commitRename = (input: HTMLInputElement) => {
    const a = ui.files.find((f) => f.key === input.dataset.cmAtt);
    const name = input.value.trim();
    if (a && name) a.name = name;
    ui.renaming = "";
    renderPanel();
    focusComposer();
  };

  const onChange = (e: Event) => {
    const input = e.target as HTMLInputElement;
    if (input.hasAttribute("data-cm-files") && input.files?.length) {
      addFiles([...input.files]);
      input.value = "";
    }
  };

  const onInput = (e: Event) => {
    const input = e.target as HTMLInputElement;
    if (input.hasAttribute?.("data-cm-editor")) editorChanged();
    else if (input.name === "forum-query") {
      ui.forumQuery = input.value;
      // From an inquiry's page, a search is of the forum: back to its list, still typing.
      if (ui.view === "item") {
        openForum(ui.room);
        const box = panel.querySelector<HTMLInputElement>('[name="forum-query"]');
        box?.focus();
        box?.setSelectionRange(box.value.length, box.value.length);
        return;
      }
      const room = comms.rooms.get(ui.room);
      const results = panel.querySelector(".gsn-cm-topic-results");
      if (room && results) results.innerHTML = forumList(room);
    } else if (input.name?.startsWith("item-reply:"))
      ui.itemDrafts.set(input.name.slice("item-reply:".length), input.value);
    else if (input.name?.startsWith("item-edit:"))
      ui.itemDrafts.set(`edit:${input.name.slice("item-edit:".length)}`, input.value);
    else if (input.name === "title" && input.closest(".gsn-cm-adder")) ui.addDraft = input.value;
    else if (input.name === "search" && input.closest(".gsn-cm-search")) {
      ui.search = input.value;
      const results = panel.querySelector(".gsn-cm-search-results");
      if (results) results.innerHTML = searchResults();
    } else if (input.hasAttribute("data-cm-picker-q")) {
      ui.pickerQuery = input.value;
      renderPanel();
    }
  };

  const onSubmit = (e: SubmitEvent) => {
    const form = (e.target as HTMLElement).closest<HTMLElement>("[data-cm-form]");
    if (!form) return;
    e.preventDefault();
    const kind = form.dataset.cmForm;
    if (kind === "send" && ui.editing) {
      const id = ui.editing;
      const text = ui.draft.trim();
      const links = draftLinks().map((url) => linkPreviews.ready(comms.server, url));
      const m = comms.findMessage(id);
      if (!text && !m?.embeds.length) {
        ui.sendError = "A message needs some text. To remove it, use Delete in its menu.";
        return render();
      }
      const line = ui.timeline;
      comms.typing(line, false);
      endEdit();
      render();
      focusComposer();
      if (m)
        Promise.all(links)
          .then((embeds) => comms.editMessage(id, text, embeds))
          .catch((err: Error) => {
            comms.notice(line, `Couldn't save that edit: ${err?.message || "the server refused"}`);
          });
      return;
    }
    if (kind === "send") {
      const text = ui.draft.trim();
      const files = ui.files;
      const links = draftLinks().map((url) => linkPreviews.ready(comms.server, url));
      if (!text && !files.length) return;
      const replyTo = ui.replyTo || undefined;
      const line = ui.timeline;
      ui.draft = "";
      ui.cleared = null;
      comms.typing(line, false);
      resetHistory();
      ui.replyTo = "";
      ui.picker = false;
      ui.files = [];
      ui.renaming = "";
      ui.sendError = "";
      const done = () => files.forEach((a) => a.preview && URL.revokeObjectURL(a.preview));
      const uploads = files.map((a) => ({ file: a.file, name: a.name }));
      const command = isCommand(text);
      // With commands on, "//" escapes a message that starts with "/".
      const posted = comms.commands && text.startsWith("//") ? text.slice(1) : text;
      (command
        ? comms.command(line, text, replyTo, uploads)
        : Promise.all(links).then((embeds) => comms.send(line, posted, replyTo, uploads, embeds))
      )
        .then(done)
        .catch((err: Error) => {
          // A failed command: its error shows where its reply would, and the line comes back.
          if (command && !/^Could not upload/.test(err.message)) {
            ui.draft = text;
            ui.replyTo = replyTo ?? "";
            ui.files = files;
            comms.notice(
              line,
              `${text.split(/\s/)[0]}: ${err.message || "That did not go through."}`,
            );
            render();
            return;
          }
          // An upload that failed came after the message went out; anything else did not send.
          if (!/^Could not upload/.test(err.message)) {
            ui.draft = text;
            ui.replyTo = replyTo ?? "";
            ui.files = files;
          } else done();
          fail(err);
        });
      sentEndUntil = performance.now() + SENT_END_MS;
      render();
      focusComposer();
    } else if (kind === "add") {
      const title = ui.addDraft.trim();
      const parent = ui.adding === "thread" ? ui.room : undefined;
      const adding = ui.adding;
      ui.adding = "";
      ui.addDraft = "";
      if (!title) return render();
      comms
        .createRoom(title, parent)
        .then((id) => {
          ui.view = "chat";
          if (adding === "room") {
            ui.room = id;
            ui.forumQuery = "";
            ui.timeline = "";
            collapsedRooms.delete(roomKey(id));
          } else ui.timeline = id;
          render();
          opts.closeDrawer?.();
          focusComposer();
        })
        .catch(fail);
    }
  };

  // Escape closes what is open in the room before it reaches the shell (which closes Comms).
  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLInputElement;
    if (t.hasAttribute?.("data-cm-editor")) {
      if (e.isComposing) return;
      const mod = e.ctrlKey || e.metaKey;
      const suggestion = mention ?? emojiSuggestion;
      if (suggestion && !mod && !e.altKey) {
        const n = suggestion.items.length;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          suggestion.index = (suggestion.index + (e.key === "ArrowDown" ? 1 : n - 1)) % n;
          drawSuggestions();
          return;
        }
        if (!e.shiftKey && (e.key === "Tab" || e.key === "Enter")) {
          e.preventDefault();
          if (mention) acceptMention(mention.items[mention.index].id);
          else if (emojiSuggestion)
            acceptEmojiSuggestion(emojiSuggestion.items[emojiSuggestion.index].value);
          return;
        }
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          if (mention) mentionDismissed = mention.start;
          else emojiDismissed = suggestion.start;
          mention = null;
          emojiSuggestion = null;
          drawSuggestions();
          return;
        }
      }
      // Up in an empty composer edits my latest message here.
      if (
        e.key === "ArrowUp" &&
        !mod &&
        !e.shiftKey &&
        !e.altKey &&
        !ui.draft &&
        !ui.editing &&
        !ui.files.length
      ) {
        const mine = (comms.messages.get(ui.timeline) ?? []).findLast(
          (m) => m.from.id === comms.me?.id && m.text && !m.notice,
        );
        if (mine && !readOnly()) {
          e.preventDefault();
          startEdit(mine.id);
          return;
        }
      }
      if (e.key === "Enter") {
        // Enter sends; Shift+Enter is a new line. On touch keyboards Enter is a new line
        // and Transmit sends.
        e.preventDefault();
        if (e.shiftKey || coarse()) insertText("\n");
        else t.closest<HTMLFormElement>("form")?.requestSubmit();
        return;
      }
      const key = e.key.toLowerCase();
      if (mod && !e.altKey && (key === "z" || key === "y")) {
        e.preventDefault();
        undo(key === "y" || e.shiftKey ? 1 : -1);
        return;
      }
      if (mod && !e.altKey && !e.shiftKey && (key === "b" || key === "i" || key === "u")) {
        e.preventDefault();
        wrapSelection(key === "b" ? "**" : key === "i" ? "*" : "__");
        return;
      }
    }
    if (t.name === "att-name") {
      if (e.key === "Enter") {
        e.preventDefault();
        commitRename(t);
      } else if (e.key === "Escape") {
        e.stopPropagation();
        ui.renaming = "";
        renderPanel();
        focusComposer();
      }
      return;
    }
    const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName ?? "");
    if (
      (e.ctrlKey || e.metaKey) &&
      !e.altKey &&
      !e.shiftKey &&
      e.key.toLowerCase() === "f" &&
      (ui.view === "forum" || ui.view === "item")
    ) {
      e.preventDefault();
      panel.querySelector<HTMLInputElement>('[name="forum-query"]')?.focus();
      return;
    }
    if (
      (e.ctrlKey || e.metaKey) &&
      !e.altKey &&
      !e.shiftKey &&
      e.key.toLowerCase() === "f" &&
      ui.view === "chat" &&
      lineRoom()
    ) {
      e.preventDefault();
      openSearch();
      return;
    }
    if (e.key === "?" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openShortcuts();
      return;
    }
    if (t.name === "search" && t.closest?.(".gsn-cm-search") && e.key === "Enter") {
      e.preventDefault();
      panel.querySelector<HTMLElement>(".gsn-cm-search [data-cm-found]")?.click();
      return;
    }
    if (
      (t.name?.startsWith("item-reply:") || t.name?.startsWith("item-edit:")) &&
      e.key === "Enter" &&
      (e.ctrlKey || e.metaKey) &&
      !e.altKey
    ) {
      e.preventDefault();
      t.closest(".gsn-cm-item-form")
        ?.querySelector<HTMLElement>('[data-cm="item-send"], [data-cm="item-save"]')
        ?.click();
      return;
    }
    if (e.key !== "Escape") return;
    // An inquiry's page: Escape closes an open reply box, then goes back to the forum.
    if (ui.view === "item" && !ui.roomMenu) {
      e.stopPropagation();
      if (ui.itemEdit) closeItemEdit();
      else if (ui.itemReply) {
        const id = ui.itemReply;
        ui.itemReply = "";
        ui.itemError = "";
        renderPanel();
        panel
          .querySelector<HTMLElement>(`[data-cm-fk="reply:${CSS.escape(id)}"]`)
          ?.focus({ preventScroll: true });
      } else openRoomView("forum");
      return;
    }
    if (ui.roomMenu) {
      e.stopPropagation();
      ui.roomMenu = ui.roomMenu === "mute" ? "open" : "";
      renderPanel();
      if (!ui.roomMenu)
        panel.querySelector<HTMLElement>('[data-cm="room-menu"]')?.focus({ preventScroll: true });
      return;
    }
    if (ui.search !== null) {
      e.stopPropagation();
      ui.search = null;
      renderPanel();
      focusComposer();
      return;
    }
    if (ui.descOpen) {
      e.stopPropagation();
      ui.descOpen = false;
      renderPanel();
      return;
    }
    if (ui.asideOpen) {
      e.stopPropagation();
      setAside(false);
      panel.querySelector<HTMLElement>(".gsn-cm-aside-toggle")?.focus();
      return;
    }
    if (ui.moreFor) {
      e.stopPropagation();
      const id = ui.moreFor;
      ui.moreFor = "";
      swapActs(id);
      panel
        .querySelector<HTMLElement>(`[data-msg="${CSS.escape(id)}"] [data-cm-more]`)
        ?.focus({ preventScroll: true });
      return;
    }
    if (ui.picker || ui.adding || ui.replyTo || ui.editing) {
      e.stopPropagation();
      if (ui.picker) ui.picker = false;
      else if (ui.editing) {
        endEdit();
        render();
        focusComposer();
        return;
      } else if (ui.adding) ui.adding = "";
      else ui.replyTo = "";
      render();
    }
  };

  // Edits the browser would make with its own formatting or history go through the draft.
  const onBeforeInput = (e: InputEvent) => {
    if (!(e.target as Element).hasAttribute?.("data-cm-editor")) return;
    const type = e.inputType;
    if (type === "historyUndo" || type === "historyRedo") {
      e.preventDefault();
      undo(type === "historyUndo" ? -1 : 1);
    } else if (type.startsWith("format")) e.preventDefault();
    else if (type === "insertParagraph" || type === "insertLineBreak") {
      // Enter is handled on keydown; this is a soft keyboard's, which may not send one.
      e.preventDefault();
      insertText("\n");
    } else if (
      (type === "insertFromPaste" ||
        type === "insertFromDrop" ||
        type === "insertReplacementText") &&
      e.dataTransfer?.files.length
    ) {
      e.preventDefault();
      addFiles([...e.dataTransfer.files]);
    }
  };
  const onCompositionStart = (e: Event) => {
    if ((e.target as Element).hasAttribute?.("data-cm-editor")) composing = true;
  };
  const onCompositionEnd = (e: Event) => {
    if (!(e.target as Element).hasAttribute?.("data-cm-editor")) return;
    composing = false;
    editorChanged();
    if (renderAfterComposition) {
      renderAfterComposition = false;
      schedule();
    }
  };
  // Where the caret was, for inserting after the editor lost focus to a button.
  const onSelectionChange = () => {
    const box = editor();
    if (!box || composing) return;
    const sel = selectionIn(box);
    if (sel) lastSel = sel;
    updateSuggestions();
  };

  // A press on a suggestion picks it; preventing the default keeps the editor focused.
  const onSuggestionDown = (e: MouseEvent) => {
    const item = (e.target as Element).closest?.<HTMLElement>(
      "[data-cm-mention], [data-cm-emoji-suggestion]",
    );
    if (!item || !panel.contains(item)) return;
    e.preventDefault();
    if (item.dataset.cmMention) acceptMention(item.dataset.cmMention);
    else if (item.dataset.cmEmojiSuggestion) acceptEmojiSuggestion(item.dataset.cmEmojiSuggestion);
  };

  const onEditorCopy = (e: ClipboardEvent) => {
    const box = editor();
    const selection = window.getSelection();
    if (!box || !e.clipboardData || !box.contains(e.target as Node) || !selection?.rangeCount)
      return;
    const range = selection.getRangeAt(0);
    if (
      !Array.from(box.querySelectorAll("[data-cm-editor-emoji], [data-cm-editor-atom]")).some(
        (emoji) => range.intersectsNode(emoji),
      )
    )
      return;
    const offsets = selectionIn(box);
    if (!offsets || offsets.start === offsets.end) return;
    e.preventDefault();
    e.clipboardData.setData("text/plain", ui.draft.slice(offsets.start, offsets.end));
    if (e.type === "cut") insertText("");
  };

  // Leaving the rename box keeps what was typed. Leaving an empty "new room" or "new
  // thread" box puts it away; checked a moment later, so a redraw (which replaces the box)
  // or a click on its own + (which toggles it) is not taken for leaving.
  const onBlur = (e: FocusEvent) => {
    const t = e.target as HTMLInputElement;
    if (t.hasAttribute?.("data-cm-editor")) queueMicrotask(updateSuggestions);
    if (t.name === "att-name" && ui.renaming === t.dataset.cmAtt) commitRename(t);
    if (t.closest?.(".gsn-cm-adder")) {
      const toggle = (e.relatedTarget as Element | null)?.closest?.("[data-cm-add]");
      if (toggle) return;
      setTimeout(() => {
        const input = side.querySelector<HTMLInputElement>(".gsn-cm-adder input");
        if (!ui.adding || !input || document.activeElement === input || ui.addDraft.trim()) return;
        ui.adding = "";
        ui.addDraft = "";
        renderSide();
      }, 0);
    }
  };

  // ---- on-screen keyboards ----
  // Where the keyboard shrinks only the visual viewport (iOS Safari; Chrome without
  // interactive-widget), the app takes the visible height and the page is not panned, so
  // the composer stays above the keyboard; a feed at its latest message stays there.
  const vv = window.visualViewport;
  const fitViewport = () => {
    if (!vv) return;
    const feed = panel.querySelector<HTMLElement>(".gsn-cm-feed");
    const atBottom = !!feed && feed.scrollHeight - feed.scrollTop - feed.clientHeight < 60;
    const covered = window.innerHeight - vv.height > 80;
    const root = document.documentElement;
    if (covered) root.style.setProperty("--gsn-vv-h", `${Math.round(vv.height)}px`);
    else root.style.removeProperty("--gsn-vv-h");
    root.classList.toggle("gsn-keyboard", covered);
    if (covered && (window.scrollY || document.scrollingElement?.scrollTop)) window.scrollTo(0, 0);
    if (feed && atBottom) requestAnimationFrame(() => (feed.scrollTop = feed.scrollHeight));
  };
  vv?.addEventListener("resize", fitViewport);
  vv?.addEventListener("scroll", fitViewport);
  // Focusing the editor opens the keyboard: keep the latest message and the box in view.
  const onFocusIn = (e: FocusEvent) => {
    if (!(e.target as Element).hasAttribute?.("data-cm-editor")) return;
    setTimeout(fitViewport, 50);
    setTimeout(fitViewport, 350);
  };
  panel.addEventListener("focusin", onFocusIn);

  const unsubscribe = comms.subscribe(schedule);
  const unsubscribeTyping = comms.onTyping(renderTyping);
  const unmountServer = opts.server ? mountServer(opts.server) : () => {};
  noteWaiters.add(schedule);
  // A minute's tick keeps "24m" ages honest.
  const tick = window.setInterval(() => renderSide(), 60_000);
  const hosts = [panel, side, ...(opts.me ? [opts.me] : [])];
  for (const host of hosts) {
    host.addEventListener("click", onClick);
    host.addEventListener("input", onInput);
    host.addEventListener("submit", onSubmit);
    host.addEventListener("keydown", onKey);
    // Scroll does not bubble; the feed is redrawn, so listen on the panel while capturing.
    if (host === panel) host.addEventListener("scroll", onScroll, true);
    host.addEventListener("paste", onPaste);
    host.addEventListener("change", onChange);
    host.addEventListener("dragover", onDrag);
    host.addEventListener("dragleave", onDrag);
    host.addEventListener("drop", onDrag);
    host.addEventListener("focusout", onBlur);
    host.addEventListener("beforeinput", onBeforeInput as EventListener);
    host.addEventListener("compositionstart", onCompositionStart);
    host.addEventListener("compositionend", onCompositionEnd);
  }
  document.addEventListener("pointerdown", onDocDown, true);
  document.addEventListener("selectionchange", onSelectionChange);
  document.addEventListener("keydown", onSelectKey, true);
  panel.addEventListener("mousedown", onSuggestionDown);
  panel.addEventListener("mousedown", onSelectDown);
  panel.addEventListener("copy", onEditorCopy);
  panel.addEventListener("cut", onEditorCopy);
  panel.addEventListener("wheel", releaseSentEnd, { passive: true });
  panel.addEventListener("touchstart", releaseSentEnd, { passive: true });
  window.addEventListener("hashchange", readHash);
  readHash();
  comms.ensure();
  render();

  return () => {
    inquiryDialog?.close();
    linkPreviews.dispose();
    clearTimeout(draftPreviewTimer);
    unsubscribe();
    unsubscribeTyping();
    unmountServer();
    document.removeEventListener("keydown", onSelectKey, true);
    panel.removeEventListener("mousedown", onSuggestionDown);
    panel.removeEventListener("mousedown", onSelectDown);
    panel.removeEventListener("copy", onEditorCopy);
    panel.removeEventListener("cut", onEditorCopy);
    panel.removeEventListener("wheel", releaseSentEnd);
    panel.removeEventListener("touchstart", releaseSentEnd);
    setEmojiRenderer(null);
    setMentionResolver(null);
    comms.typing("", false);
    noteWaiters.delete(schedule);
    clearInterval(tick);
    cancelAnimationFrame(frame);
    for (const host of hosts) {
      host.removeEventListener("click", onClick);
      host.removeEventListener("input", onInput);
      host.removeEventListener("submit", onSubmit);
      host.removeEventListener("keydown", onKey);
      host.removeEventListener("scroll", onScroll, true);
      host.removeEventListener("paste", onPaste);
      host.removeEventListener("change", onChange);
      host.removeEventListener("dragover", onDrag);
      host.removeEventListener("dragleave", onDrag);
      host.removeEventListener("drop", onDrag);
      host.removeEventListener("focusout", onBlur);
      host.removeEventListener("beforeinput", onBeforeInput as EventListener);
      host.removeEventListener("compositionstart", onCompositionStart);
      host.removeEventListener("compositionend", onCompositionEnd);
    }
    closeEmoji();
    closeProfile();
    closeSettings();
    disposeTerminals();
    panel.classList.remove("aside-open");
    clearTimeout(copiedTimer);
    document.removeEventListener("pointerdown", onDocDown, true);
    vv?.removeEventListener("resize", fitViewport);
    vv?.removeEventListener("scroll", fitViewport);
    panel.removeEventListener("focusin", onFocusIn);
    document.documentElement.style.removeProperty("--gsn-vv-h");
    document.documentElement.classList.remove("gsn-keyboard");
    document.removeEventListener("selectionchange", onSelectionChange);
    window.removeEventListener("hashchange", readHash);
    clearTimeout(olderTimer);
    cancelAnimationFrame(scrollFrame);
    ui.files.forEach((a) => a.preview && URL.revokeObjectURL(a.preview));
    if (opts.me) opts.me.innerHTML = "";
    comms.setActive("");
    panel.innerHTML = "";
    side.innerHTML = "";
    delete panel.dataset.line;
  };
}
