/** Lets any button on the contest page open the Creator Quest popups (owned by MoneyRain). */
export type QuestPopup = "join" | "rules";

export const QUEST_OPEN_EVENT = "quest:open";

export function openQuest(which: QuestPopup) {
  window.dispatchEvent(new CustomEvent<QuestPopup>(QUEST_OPEN_EVENT, { detail: which }));
}
