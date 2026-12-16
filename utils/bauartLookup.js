import { bauartDetailsMap, bauartMap } from '../bauartMap.js';
function getBauartPrefix(value) {
    return value.length >= 4 ? value.slice(0, Number(value[0]) > 4 ? 3 : 4) : '';
}
export function lookupMachineName(value) {
    return bauartMap[getBauartPrefix(value)] ?? '';
}
export function lookupBauartApprovalDate(value) {
    return bauartDetailsMap[getBauartPrefix(value)]?.date ?? '';
}
export function lookupBauartTrVersion(value) {
    return bauartDetailsMap[getBauartPrefix(value)]?.trVersion ?? '';
}
