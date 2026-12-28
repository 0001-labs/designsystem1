import { contrastRatio, TEXT_CONTRAST_MINIMUM, type RGBA } from '../../1-root/constraints/paint'
import interArrows from './inter-arrows'

export const ink = '#2a2a2a'
const green = '#99ff73'
export const font = "'Inter Arrows','GT-America-Standard-Regular',Arial,Helvetica,sans-serif"
const typeIn = (color: string) => `font-family:${font};font-size:14px;font-weight:400;line-height:20px;mso-line-height-rule:exactly;letter-spacing:-0.4px;color:${color}`
export const emailType = typeIn(ink)
const gridPosition = 'calc(50% + 10px) 0, 0 28px'
const rule = 'rgba(0,0,0,0.07)'
const gridIn = (line: string) =>
  `linear-gradient(to right,${line} 1px,transparent 1px),repeating-linear-gradient(to bottom,${line} 0 1px,transparent 1px 20px)`

export interface EmailColours { paper: string; ink: string }

const channels = (hex: string) => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16) / 255) as [number, number, number]
const mix = (from: string, to: string, amount: number) => {
  const target = channels(to)
  return `#${channels(from).map((value, at) => Math.round((value + (target[at]! - value) * amount) * 255).toString(16).padStart(2, '0')).join('')}`
}
const contrast = (a: string, b: string) => contrastRatio([...channels(a), 1] as RGBA, [...channels(b), 1] as RGBA)
const label = ({ paper, ink }: EmailColours) => mix(paper, ink, 0.12)

export function emailColours(paper: string, ink: string): EmailColours | undefined {
  if (![paper, ink].every(colour => /^#[0-9a-f]{6}$/i.test(colour))) return undefined
  const ground = label({ paper, ink })
  const pole = contrast(ground, '#000000') > contrast(ground, '#ffffff') ? '#000000' : '#ffffff'
  for (let step = 0; step <= 20; step += 1) {
    const colours = { paper, ink: mix(ink, pole, step / 20) }
    if (contrast(label(colours), colours.ink) >= TEXT_CONTRAST_MINIMUM) return colours
  }
  return { paper, ink: pole }
}

export function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character]!,
  )
}

export function gridText(content: string): string {
  return `<div class="ds-email-ink" style="display:block;position:relative;top:2px;padding-left:2px">${content}</div>`
}

export function primaryEmailButton(
  label: string,
  href: string,
  colours?: EmailColours,
): string {
  return `<a class="ds-email-action ds-email-type" href="${escapeHtml(href)}" style="${typeIn(colours?.paper ?? ink)};box-sizing:border-box;height:16px;line-height:15px;font-weight:500;letter-spacing:normal;vertical-align:top;display:inline-block;white-space:nowrap;border:0;border-radius:0;background-color:${colours?.ink ?? green};padding:0.5px;text-align:left;text-decoration:none"><span class="ds-email-action-label" style="display:block;line-height:15px;mso-line-height-rule:exactly;letter-spacing:normal">${escapeHtml(label)}</span></a>`
}

function scaledEmailCss(scale: number | 'fluid', line: string): string {
  const px = (value: number) =>
    scale === 'fluid'
      ? `${Number(((value / 280) * 100).toFixed(6))}vw`
      : `${Number((value * scale).toFixed(4))}px`
  const ruleStart = `calc(${px(20)} + 8px)`
  return `
.ds-email-type {font-size:${px(14)} !important;line-height:${px(20)} !important;letter-spacing:${px(-0.4)} !important;}
.ds-email-paper {min-height:${px(640)} !important;background-image:linear-gradient(to right,${line} 1px,transparent 1px),repeating-linear-gradient(to bottom,${line} 0 1px,transparent 1px ${px(20)}) !important;background-size:${px(20)} 100%,100% calc(100% - ${px(20)} - 8px) !important;background-position:calc(50% + ${px(10)}) 0,0 ${ruleStart} !important;}
.ds-email-outer {padding:calc(8px + ${px(20)}) ${px(20)} ${px(20)} !important;}
.ds-email-page {width:${px(240)} !important;}
.ds-email-cell-row {height:${px(20)} !important;}
.ds-email-cell {width:${px(80)} !important;height:${px(20)} !important;}
.ds-email-paragraph {margin-top:${px(20)} !important;}
.ds-email-content p,.ds-email-content h1 {margin-bottom:${px(20)} !important;}
.ds-email-section {margin:0 0 ${px(20)} !important;}
.ds-email-detail {padding-bottom:${px(20)} !important;}
.ds-email-cell-wide {width:${px(160)} !important;}
.ds-email-cell-label {font-size:${px(14)} !important;line-height:${px(20)} !important;font-weight:400 !important;letter-spacing:normal !important;}
.ds-email-ink {top:${px(2)} !important;padding-left:${px(2)} !important;}
.ds-email-cell-ink {padding:0 4px !important;}
.ds-email-gap-one {padding-top:${px(20)} !important;}
.ds-email-gap-two {padding-top:${px(40)} !important;}
.ds-email-company-row {padding-top:${px(100)} !important;}
.ds-email-greeting {padding-top:${px(20)} !important;}
.ds-email-action-row {padding-top:${px(44)} !important;}
.ds-email-action {letter-spacing:normal !important;height:${px(16)} !important;line-height:${px(15)} !important;padding:${px(0.5)} !important;}
.ds-email-action-label {line-height:${px(15)} !important;}`
}

const responsiveStyles = (line: string) => `
@media screen and (max-width:700px) {${scaledEmailCss(2, line)}}
@media screen and (max-width:559.98px) {${scaledEmailCss('fluid', line)}}
@media screen and (max-width:209.98px) {${scaledEmailCss(0.75, line)}}`

function darkGrid(cell: string): string {
  return `.ds-email-paper {background-image:linear-gradient(to right,#202020 1px,transparent 1px),repeating-linear-gradient(to bottom,#202020 0 1px,transparent 1px ${cell}) !important;}`
}

const darkStyles = `
:root {color-scheme:light dark;supported-color-schemes:light dark;}
@media (prefers-color-scheme:dark) {
  body.ds-email-type,.ds-email-paper {background-color:#000000 !important;}
  .ds-email-type {color:#eeeeee !important;}
  .ds-email-company {color:#383838 !important;}
  .ds-email-cell {background-color:#3c3c3c !important;color:#b8b8b8 !important;}
  .ds-email-action {background-color:#99ff73 !important;color:#2a2a2a !important;}
  ${darkGrid('20px')}
}
@media screen and (prefers-color-scheme:dark) and (max-width:700px) {${darkGrid('40px')}}
@media screen and (prefers-color-scheme:dark) and (max-width:559.98px) {${darkGrid('7.142857vw')}}
@media screen and (prefers-color-scheme:dark) and (max-width:209.98px) {${darkGrid('15px')}}`

export interface EmailFrameOptions {
  product: string
  homeUrl: string
  title: string
  preheader?: string
  language?: string
  fontUrl?: string
  wideLabel?: boolean
  plain?: boolean
  colours?: EmailColours
  headerHtml?: string
  beforeHeaderHtml?: string
  brandStyles?: string
}

export function emailFrame(options: EmailFrameOptions, body: string): string {
  const { product, homeUrl, title, preheader = '', language = 'en', fontUrl, wideLabel = false, headerHtml, beforeHeaderHtml = '', brandStyles = '', colours } = options
  const plain = options.plain === true
  const line = colours ? mix(colours.paper, colours.ink, 0.1) : rule
  const paper = colours?.paper ?? '#ffffff'
  const emailType = typeIn(colours?.ink ?? ink)
  return `<!doctype html>
<html lang="${escapeHtml(language)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${escapeHtml(title)}</title>
<style>
${plain ? `@media screen and (max-width:700px) {.ds-email-page {width:100% !important;max-width:480px !important;}.ds-email-outer {padding:40px 20px !important;}}` : responsiveStyles(line)}
.ds-email-type a {overflow-wrap:anywhere;word-break:break-word;}
${colours ? ':root {color-scheme:light dark;supported-color-schemes:light dark;}' : plain ? `@media (prefers-color-scheme:dark) {.ds-email-paper {background-color:#171717 !important;}.ds-email-type {color:#eeeeee !important;}}` : darkStyles}
${brandStyles}
</style>
<style>
${interArrows}
${fontUrl ? `@font-face { font-family:'GT-America-Standard-Regular'; src:url('${escapeHtml(fontUrl)}') format('woff2'); font-weight:400; font-style:normal; mso-font-alt:Arial; }` : ''}
</style>
<!--[if mso]><style>body,table,td,a,p {font-family:'Inter Arrows',Arial,Helvetica,sans-serif !important;}</style><![endif]-->
</head>
<body class="ds-email-type" style="margin:0;padding:0;background-color:${paper};${emailType};-webkit-text-size-adjust:100%">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">${escapeHtml(preheader)}</div>` : ''}
<table class="ds-email-paper ds-email-type" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${plain ? `background-color:${paper};` : `min-height:640px;background-color:${paper};background-image:${gridIn(line)};background-size:20px 100%,100% calc(100% - 28px);background-position:${gridPosition};background-repeat:repeat-x,no-repeat;`}${emailType}"><tr><td class="ds-email-outer" align="center" valign="top" style="padding:${plain ? '40px 20px' : '28px 20px 20px'}">
<table class="ds-email-page ds-email-type" role="presentation" width="${plain ? 480 : 240}" cellpadding="0" cellspacing="0" style="width:${plain ? 480 : 240}px;max-width:100%;table-layout:fixed;border-collapse:collapse;${emailType}">
${beforeHeaderHtml}
${headerHtml ?? `<tr><td class="ds-email-cell-row" align="right" height="20" style="height:20px;padding:0;font-size:0;line-height:0"><a href="${escapeHtml(homeUrl)}" class="ds-email-cell ds-email-cell-label${wideLabel ? ' ds-email-cell-wide' : ''}" style="text-decoration:none;position:relative;display:block;margin-left:auto;box-sizing:border-box;width:${wideLabel ? 160 : 80}px;height:20px;border:0;background-color:${colours ? label(colours) : '#e6e6e6'};font-family:${font};font-size:14px;line-height:20px;mso-line-height-rule:exactly;font-weight:400;letter-spacing:normal;color:${colours?.ink ?? '#5f5f5f'};text-align:left"><span class="ds-email-cell-ink" style="display:block;box-sizing:border-box;padding:0 4px;white-space:nowrap;overflow:hidden">${escapeHtml(product)}</span></a></td></tr>`}
${body}

</table></td></tr></table></body></html>`
}

export function emailRow(html: string, gap: 0 | 20 | 40 = 20, colours?: EmailColours): string {
  const gapClass = gap === 40 ? ' ds-email-gap-two' : gap === 20 ? ' ds-email-gap-one' : ''
  return `<tr><td class="ds-email-type${gapClass}" style="padding:${gap}px 0 0;${typeIn(colours?.ink ?? ink)}">${gridText(html)}</td></tr>`
}

export function emailAction(label: string, href: string, colours?: EmailColours): string {
  return `<tr><td class="ds-email-action-row" style="padding:44px 0 0;font-size:0;line-height:0">${primaryEmailButton(label, href, colours)}</td></tr>`
}

export function emailMessage(options: EmailFrameOptions & { paragraphs: string[]; action?: { label: string; href: string }; footer?: string }) {
  const { paragraphs, action, footer, colours } = options
  const html = emailFrame(options,
    emailRow(`<h1 style="margin:0;font:inherit;letter-spacing:inherit">${escapeHtml(options.title)}</h1>`, 40, colours) +
    paragraphs.map(p => emailRow(escapeHtml(p).replace(/\n/g, '<br>'), 20, colours)).join('') +
    (action ? emailAction(action.label, action.href, colours) : '') +
    (footer ? emailRow(escapeHtml(footer), 40, colours) : ''))
  const text = [options.product, options.title, ...paragraphs, action ? `${action.label}: ${action.href}` : '', footer].filter(Boolean).join('\n\n')
  return { subject: options.title, html, text }
}
