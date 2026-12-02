import { ConflictError } from "./errors/conflict-error";
import { InMemoryLessonRepository } from "./repositories/in-memory/lesson.repository";
import { LessonService } from "./service/lesson.service";

const repo = new InMemoryLessonRepository();
const service = new LessonService(repo);

const newLesson = service.createLesson({
  title: "java eeee",
  courseId: "qwwwew",
  durationMinutes: 12,
});

console.log(newLesson);

try {
  const newLessonTry = service.createLesson({
    title: "java eee",
    courseId: "qwwwewr",
    durationMinutes: 12,
  });
  console.log(newLessonTry);
} catch (error) {
  console.log(error instanceof ConflictError);
}
