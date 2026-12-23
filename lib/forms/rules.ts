import { z } from "zod";

/*
 * Rules shared by the forms in the browser and the routes on the server, so the two never disagree
 * about what is allowed. Every message is written for the person filling in the form.
 */

/** A phone number with or without a country code: 7 to 15 digits, with spaces, dashes or brackets. */
export const PHONE_PATTERN = /^\+?[0-9][0-9 ().-]{5,24}$/;
export const isPhone = (value: string) => {
  const digits = value.replace(/\D/g, "").length;
  return PHONE_PATTERN.test(value) && digits >= 7 && digits <= 15;
};
export const PHONE_MESSAGE = "Enter a phone number with the country code, like +254 700 000 000";

export const phone = z.string().trim().max(40, PHONE_MESSAGE).refine(isPhone, PHONE_MESSAGE);

/** Postgres integers stop at 2,147,483,647; pay is capped far below that. */
export const PAY_MAX = 1_000_000;
export const HOURS_MIN = 1;
export const HOURS_MAX = 84;
export const HEADCOUNT_MIN = 1;
export const HEADCOUNT_MAX = 500;
export const YEARS_MAX = 60;
export const QUESTIONS_MAX = 8;
export const QUESTION_MIN = 5;
export const QUESTION_MAX = 300;
export const ANSWER_MAX = 2000;
export const NOTE_MAX = 2000;
export const LANGUAGES_MAX = 12;
export const SKILLS_MAX = 30;
export const ALERTS_MAX = 20;

export const APPLICATION_SHIFTS = ["morning", "afternoon", "night", "weekend"] as const;
