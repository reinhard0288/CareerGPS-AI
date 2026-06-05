declare module "next" {
  export interface Metadata {
    title: string;
    description: string;
    icons?: any;
  }
}
declare module "next/font/google" {
  export function Inter(options?: any): any;
  export function Space_Grotesk(options?: any): any;
}
