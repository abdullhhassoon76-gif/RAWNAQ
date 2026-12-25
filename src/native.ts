import { registerPlugin, Capacitor } from "@capacitor/core";
export interface RawnaqNativePlugin {
  getMedia(options:{limit?:number}): Promise<{items:{id:string;uri:string;name:string;bucket:string;date:number;type:string}[]}>;
  authenticate(): Promise<{ok:boolean}>;
}
export const RawnaqNative = registerPlugin<RawnaqNativePlugin>("RawnaqNative");
export const isNative = () => Capacitor.isNativePlatform();
export const fileSrc = (uri:string) => Capacitor.convertFileSrc(uri);
