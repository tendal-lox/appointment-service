import type { MercuriusContext } from 'mercurius';

// Simple wiring (can be replaced by a DI container later)
// const repo = new AppointmentRepositoryImpl();
// const createAppointmentUC = new CreateAppointment(repo);
// const getAppointmentUC = new GetAppointmentById(repo);
// const listAppointmentsUC = new ListAppointments(repo);

const resolvers = {
    Query: {
        appointment: async (_: unknown, { id }: { id: number }, { scope }: MercuriusContext) => {
            const getAppointmentUC = scope.resolve('getAppointmentUseCase');
            return getAppointmentUC.execute(id);
        }
    },
    Mutation: {
        createAppointment: async (_: unknown, { input }: any, { scope }: MercuriusContext) => {
            const createAppointmentUC = scope.resolve('createAppointmentUseCase');
            return createAppointmentUC.execute(input);
        }
    }
};

export default resolvers;
