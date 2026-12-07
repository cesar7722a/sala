import { ConflictError } from "./errors/conflict-error";
import { InMemoryCoursesRepository } from "./repositories/in-memory/courses.repository";
import { InMemoryLessonRepository } from "./repositories/in-memory/lesson.repository";
import { LessonService } from "./service/lesson.service";

async function testService() {
  const repo = new InMemoryLessonRepository();
  const course = new InMemoryCoursesRepository();
  const service = new LessonService(repo, course);

  // Primeira criação
  const newLesson = await service.createLesson({
    title: "JavaScript-" + Date.now(),
    courseId: "qwwwew",
    durationMinutes: 12,
  });

  console.log("Aula criada:", newLesson);

  // Segunda criação com o mesmo título
  try {
    service.createLesson({
      title: "JavaScript-" + Date.now(),
      courseId: "qwwwew",
      durationMinutes: 12,
    });
  } catch (error) {
    console.log("É um ConflictError?", error instanceof ConflictError);
  }
}

testService();
