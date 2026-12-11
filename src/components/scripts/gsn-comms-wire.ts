// Apron's objects as they arrive. A server may leave any field out or send one of the wrong
// type, so every field is optional, and those the client checks before use are `unknown`.

export interface WireUser {
  user_id?: string;
  name?: string;
  status?: unknown;
  avatar?: unknown;
  roles?: unknown;
  removed?: unknown;
  ext?: { bio?: unknown; permissions?: { write?: unknown } } | null;
}

export interface WireEmbed {
  embed_id?: string;
  kind?: string;
  title?: string;
  url?: string;
  output?: unknown;
  og?: {
    title?: string;
    description?: string;
    site_name?: string;
    image?: { url?: string; width?: unknown; height?: unknown; alt?: string };
  };
  write_url?: string;
}

export interface WireBody {
  text?: string;
  embeds?: WireEmbed[];
  mentions?: unknown;
  og?: unknown;
}

/** What linkPreviewExt keeps of a link's preview, in a message's `ext`. */
export interface WireLinkPreview {
  color?: unknown;
  image_embed_id?: unknown;
  image_embed_index?: unknown;
}

export interface WireMembership {
  room_id?: string;
  log_id?: unknown;
  members?: { user?: WireUser; joined?: boolean }[];
}

export interface WireReactions {
  message_id?: string;
  log_id?: unknown;
  reactions?: { from?: WireUser; emojis?: unknown }[];
}

export interface WireMessage {
  message_id?: string;
  room_id?: string;
  prev_room_id?: string;
  log_id?: unknown;
  from?: WireUser;
  body?: WireBody;
  reply_to?: { message_id?: string };
  deleted?: boolean;
  ext?: { gsn_link_previews?: Record<string, unknown> };
}

export interface WireRoom {
  room_id?: string;
  title?: unknown;
  description?: unknown;
  parent_room_id?: string;
  private?: unknown;
  latest_log_id?: unknown;
  members?: WireUser[];
  ext?: { gsn_root?: unknown };
}

export interface WireRoomUpdate {
  users?: WireUser[];
  joined?: WireRoom[];
  updated?: WireRoom[];
  left?: WireRoom[];
  memberships?: WireMembership[];
}

export interface WireActivity {
  room_id?: string;
  from?: WireUser;
  typing?: unknown;
}

export interface WireServer {
  apron?: unknown;
  ping?: unknown;
  title?: unknown;
  description?: unknown;
  welcome?: unknown;
  avatar?: unknown;
  auth?: unknown;
  signup?: unknown;
  capabilities?: unknown;
  ext?: { emoji?: { catalog_url?: unknown } };
}

export interface WireHistory {
  memberships?: WireMembership[];
  messages?: WireMessage[];
  reactions?: WireReactions[];
  first_log_id?: unknown;
  last_log_id?: unknown;
  more?: unknown;
}

/** A passkey ceremony's options: a registration's or a sign-in's. */
export type WirePublicKey = PublicKeyCredentialCreationOptionsJSON &
  PublicKeyCredentialRequestOptionsJSON;

/** What a call answers: the fields of every method's result. */
export interface WireResult extends WireHistory {
  you?: WireUser;
  token?: unknown;
  users?: WireUser[];
  joined?: WireRoom[];
  not_joined?: WireRoom[];
  room_id?: string;
  embeds?: WireEmbed[];
  challenge_id?: unknown;
  public_key?: WirePublicKey;
}
