/** True under `npm run dev`, false in every deployed app. Opens /lab, deleting, and canceling other people's takes. */
export const IS_LOCAL = process.env.NODE_ENV === "development";
