import { prisma } from "../../lib/prisma.js";
import {
  CreateCourseDTO,
  Course,
  PaginatedResult,
} from "../../types/course.types.js";
import { ICoursesRepository } from "../interfaces/courses.repository.interface.js";

export class IPrismaCoursesRepository implements ICoursesRepository {
  async create(data: CreateCourseDTO): Promise<Course> {
    const courses = await prisma.course.create({
      data,
    });
    const formattedCourse: Course = {
      ...courses,
      price: Number(data.price),
    };

    return formattedCourse;
  }

  async findAll(): Promise<Course[]> {
    const allCourses = await prisma.course.findMany({
      include: {
        lessons: {
          orderBy: { order: "asc" },
        },
        instructor: {
          select: {
            name: true,
          },
        },
        _count: { select: { lessons: true } },
      },
    });

    return allCourses.map((course) => ({
      ...course,
      price: Number(course.price),
    }));
  }

  async findById(id: string): Promise<Course | null> {
    const course = await prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      return null;
    }

    return {
      ...course,
      price: Number(course.price),
    };
  }

  async findByTitle(title: string): Promise<Course | undefined | null> {
    const course = await prisma.course.findUnique({
      where: { title },
    });

    if (!course) {
      return null;
    }

    return {
      ...course,
      price: Number(course.price),
    };
  }

  async publishedCourse(isPublished: boolean, id: string): Promise<Course> {
    const coursePublish = await prisma.course.update({
      where: { id },
      data: {
        isPublished: isPublished,
      },
    });

    return {
      ...coursePublish,
      price: Number(coursePublish.price),
    };
  }

  async delete(id: string): Promise<void> {
    await prisma.course.delete({
      where: { id },
    });
  }

  async findCourseWidhPagination(
    skip: number,
    take: number,
  ): Promise<PaginatedResult<Course>> {
    const [allCourses, totalItems] = await Promise.all([
      prisma.course.findMany({
        skip,
        take,
        orderBy: {
          createdAt: "desc",
        },
      }),

      prisma.course.count(),
    ]);

    const courses = allCourses.map((course) => ({
      ...course,
      price: Number(course.price),
    }));

    const totalPages = Math.ceil(totalItems / take);

    return {
      page: Math.floor(skip / take) + 1,
      limit: take,
      totalItems,
      totalPages,
      data: courses,
    };
  }

  async findCourseByTitle(title: string): Promise<Course[]> {
    const course = await prisma.course.findMany({
      where: {
        title: {
          contains: title,
          mode: "insensitive",
        },
      },
    });

    return course.map((course) => ({
      ...course,
      price: Number(course.price),
    }));
  }
}
