// Type declarations for Vencord development
// This file helps with TypeScript development outside the Vencord environment

declare module "@webpack/common" {
    export const React: typeof import("react");
}

declare module "@api/Settings" {
    export function definePluginSettings(settings: any): any;
}

declare module "@utils/constants" {
    export const Devs: {
        Unknown: any;
        [key: string]: any;
    };
}

declare module "@utils/types" {
    export enum OptionType {
        BOOLEAN = 0,
        STRING = 1,
        NUMBER = 2,
        BIGINT = 3,
        SELECT = 4,
        SLIDER = 5,
        COMPONENT = 6
    }

    export interface PluginDef {
        name: string;
        description: string;
        authors: any[];
        settings?: any;
        start?(): void | Promise<void>;
        stop?(): void;
        settingsAboutComponent?: () => React.ReactElement;
        [key: string]: any;
    }

    export default function definePlugin(plugin: PluginDef): PluginDef;
}

// Additional global types that might be useful
declare global {
    interface Window {
        Vencord: any;
    }
}