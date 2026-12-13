// Publish only checked facts and approved media. Empty arrays are intentional.
import { contactChannels, journeyMilestones } from "@/data/siteContent";

export type Asset = { src: string; alt: string };
export type Event = { id: string; title: string; date: string; summary: string; artwork: Asset; href?: string };
export type Person = { id: string; name: string; role: string; group: "coordination" | "domains" | "faculty"; photo?: Asset; href?: string; email?: string; phone?: string };
export type Partner = { id: string; name: string; credit?: string; logo?: Asset; href?: string };
export type Photo = Asset & { id: string; caption?: string };
export const events: Event[] = [];
export const people: Person[] = [];
export const collaborators: Partner[] = [];
export const sponsors: Partner[] = [];
export const photos: Photo[] = [];
export const milestones = [{ id: "foundation", date: "2024", title: "AXIOS founded", description: "AXIOS Development Club was established at IIIT Bhopal." }, ...journeyMilestones];
export const channels = contactChannels.flatMap(channel => channel.href ? [{ label: channel.label, value: channel.value, href: channel.href }] : []) as {label:string; value:string; href:string}[];
