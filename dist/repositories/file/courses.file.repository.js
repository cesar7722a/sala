import fs from "node:fs";
import path from "node:path";
export class FileStorageCoursesRepository {
    filePath;
    constructor(fileName = "courses.json") {
        const dataDir = path.resolve(process.cwd(), "data");
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        this.filePath = path.join(dataDir, fileName);
        if (!fs.existsSync(this.filePath)) {
            fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), "utf-8");
        }
    }
    readFromFile() {
        const raw = fs.readFileSync(this.filePath, "utf-8");
        return JSON.parse(raw);
    }
    writeToFile(courses) {
        fs.writeFileSync(this.filePath, JSON.stringify(courses, null, 2), "utf-8");
    }
    findAll() {
        return this.readFromFile();
    }
    findById(id) {
        return this.readFromFile().find((c) => c.id === id);
    }
    findByTitle(title) {
        return this.readFromFile().find((c) => c.title.toLowerCase() === title.toLowerCase());
    }
    create(data) {
        const courses = this.readFromFile();
        const newCourse = {
            id: String(Date.now()),
            title: data.title,
            price: data.price,
            instructorId: data.instructorId,
            createdAt: new Date(),
        };
        courses.push(newCourse);
        this.writeToFile(courses);
        return newCourse;
    }
    delete(id) {
        const courses = this.readFromFile();
        const filtered = courses.filter((c) => c.id !== id);
        this.writeToFile(filtered);
    }
}
