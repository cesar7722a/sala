import { AppError } from "../errors/AppError.js";
export class CoursesController {
    coursesService;
    constructor(coursesService) {
        this.coursesService = coursesService;
    }
    list = (req, res) => {
        const search = typeof req.query.search === "string" ? req.query.search : undefined;
        const minPrice = req.query.minPrice
            ? Number(req.query.minPrice)
            : undefined;
        const maxPrice = req.query.maxPrice
            ? Number(req.query.maxPrice)
            : undefined;
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;
        const result = this.coursesService.listCourses({
            search,
            minPrice,
            maxPrice,
            page,
            limit,
        });
        return res.status(200).json({ success: true, ...result });
    };
    featured = (_req, res) => {
        const data = this.coursesService.getFeaturedCourses();
        return res.status(200).json({ success: true, data });
    };
    getById = (req, res) => {
        const id = String(req.params.id);
        const course = this.coursesService.getCourseById(id);
        return res.status(200).json({ success: true, data: course });
    };
    create = (req, res) => {
        const { title, price, instructorId } = req.body;
        if (!title || typeof price !== "number" || !instructorId) {
            throw new AppError("Campos obrigatórios inválidos: 'title' (string), 'price' (number) e 'instructorId' (number) são necessários.", 400);
        }
        const newCourse = this.coursesService.createCourse({
            title,
            price,
            instructorId,
        });
        return res.status(201).json({ success: true, data: newCourse });
    };
    delete = (req, res) => {
        const id = String(req.params.id);
        this.coursesService.deleteCourse(id);
        return res.status(204).send();
    };
}
