export class Appointment {
    public title: string;
    public reservedById: number;
    public reservedDoctorId: number;
    public startAt: any;
    public description?: string;
    public createdAt: any;
    public updatedAt: any;
    public deletedAt: any;
    public createdBy: any;
    public updatedBy: any;

    constructor(params: {
        title: string;
        reservedById: number;
        reservedDoctorId: number;
        startAt: any;
        description?: string;
        createdAt?: any;
        updatedAt?: any;
        deletedAt?: any | null;
        createdBy?: any;
        updatedBy?: any;
    }) {
        this.reservedById = params.reservedById;
        this.startAt = params.startAt;
        this.title = params.title;
        this.reservedDoctorId = params.reservedDoctorId;
        this.description = params.description;
        this.createdAt = params?.createdAt || new Date();
        this.updatedAt = params?.updatedAt || new Date();
        this.deletedAt = params?.deletedAt;
        this.createdBy = params.createdBy;
        this.updatedBy = params.updatedBy;

        this.validate();
    }

    validate() {
        if (!this.title || this.title.trim().length === 0) {
            throw new Error("Title is required");
        }
    }
}