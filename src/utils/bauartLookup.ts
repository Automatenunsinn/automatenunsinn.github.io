import { bauartDetailsMap, bauartMap, spielMap } from '../bauartMap.js';

function getBauartPrefix(value: string): string {
    return value.length >= 4 ? value.slice(0, Number(value[0]) > 4 ? 3 : 4) : '';
}

export function lookupGameName(value: string): string {
    return spielMap[getBauartPrefix(value)] ?? '';
}

export function lookupMachineName(value: string): string {
    return bauartMap[getBauartPrefix(value)] ?? '';
}

export function lookupBauartApprovalDate(value: string): string {
    return bauartDetailsMap[getBauartPrefix(value)]?.date ?? '';
}

export function lookupBauartTrVersion(value: string): string {
    return bauartDetailsMap[getBauartPrefix(value)]?.trVersion ?? '';
}
