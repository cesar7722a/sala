export class InMemoryCoursesRepository {
    courses = [
        {
            id: "1",
            title: "Fundamentos de Node.js e TypeScript",
            price: 15000,
            instructorId: 101,
            createdAt: new Date(),
        },
        {
            id: "2",
            title: "TypeScript Avançado",
            price: 20000,
            instructorId: 102,
            createdAt: new Date(),
        },
        {
            id: "3",
            title: "Express.js na Prática",
            price: 12000,
            instructorId: 103,
            createdAt: new Date(),
        },
    ];
    findAll() {
        return [...this.courses];
    }
    findById(id) {
        return this.courses.find((course) => course.id === id);
    }
    findByTitle(title) {
        return this.courses.find((course) => course.title.toLowerCase() === title.toLowerCase());
    }
    create(data) {
        const newCourse = {
            id: String(Date.now()),
            title: data.title,
            price: data.price,
            instructorId: data.instructorId,
            createdAt: new Date(),
        };
        this.courses.push(newCourse);
        return newCourse;
    }
    delete(id) {
        const index = this.courses.findIndex((course) => course.id === id);
        if (index !== -1) {
            this.courses.splice(index, 1);
        }
    }
}
