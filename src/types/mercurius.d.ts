import type { AwilixContainer } from 'awilix';

declare module 'mercurius' {
    interface MercuriusContext {
        scope: AwilixContainer;
    }
}
