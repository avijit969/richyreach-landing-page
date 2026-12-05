/** Hero navigation into the final, actionable state of the money-rain section. */
export type QuestPopup = "join" | "rules";
export const QUEST_READY_EVENT = "quest:loader-complete";

export const QUEST_SCROLL_EVENT = "quest:scroll-to-join";

export function scrollToQuest() {
  window.dispatchEvent(new Event(QUEST_SCROLL_EVENT));
}
