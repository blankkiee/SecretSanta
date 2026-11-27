export type Participant = {
  id: string;
  name: string;
  /** Secret part of this person's private link. Never sent to anyone else. */
  token: string;
  /** Index of the box they opened, or null if they haven't picked yet. */
  box: number | null;
  /** Participant id of the person they give a gift to. */
  receiverId: string | null;
};

export type Exchange = {
  id: string;
  name: string;
  budget: string;
  date: string;
  note: string;
  /** Secret key for the organizer page. */
  adminKey: string;
  createdAt: number;
  participants: Participant[];
};
