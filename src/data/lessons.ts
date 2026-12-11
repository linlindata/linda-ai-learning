import { lessonsA } from "./lessons-a";
import { lessonsB } from "./lessons-b";
import { lessonsC } from "./lessons-c";

export const lessons = [...lessonsA, ...lessonsB, ...lessonsC];
export const getLesson = (id: number) => lessons.find((l) => l.id === id);