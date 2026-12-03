/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
interface Frame { number: string; place: string; via?: string; from?: string; times?: string[]; note: string; }

const files = assets(import.meta.url, { styles: ["./bus-blind.css"], scripts: ["./bus-blind.client.ts"] });

export default async function BusBlind(ctx: Ctx<any>) {
  ctx.use(files);
  const FRAMES: Frame[] = [
    { number: '', place: 'Not in Service', note: 'Running light to wherever it is needed next. Waving at it will not help.' },
    { number: '12', place: 'Market Place', via: 'via Abbey Street', from: 'From Combe Hospital, Mondays to Saturdays', times: ['07.05', '07.35', '08.05', '08.35', '09.20', '10.20', '11.20', '12.20', '13.20', '14.20', '15.35', '17.05'], note: 'Thursdays, market day, every twenty minutes until the stalls pack up.' },
    { number: '12', place: 'Combe Hospital', via: 'via Mill Lane and Fairfield', from: 'From Market Place, Mondays to Saturdays', times: ['06.50', '07.20', '07.50', '08.50', '09.50', '10.50', '11.50', '12.50', '13.50', '14.50', '16.10', '19.30'], note: 'The 19.30 waits at the main door for the end of visiting.' },
    { number: '23', place: 'Railway Station', via: 'via Town Hall', from: 'From Ferry Slipway, Mondays to Saturdays', times: ['06.40', '07.25', '08.10', '09.40', '11.10', '12.40', '14.10', '15.40', '16.55', '17.40', '18.25', '21.05'], note: 'Connects with the up train most of the time.' },
    { number: '23', place: 'Ferry Slipway', via: 'via Harbour Road (tide permitting)', from: 'From Railway Station, Mondays to Saturdays', times: ['07.00', '07.45', '08.30', '10.00', '11.30', '13.00', '14.30', '16.00', '17.15', '18.00', '18.45', '21.25'], note: 'At spring tides the bus turns at the Anchor and you walk the last hundred yards.' },
    { number: '31', place: 'Upper Wendling', via: 'via Five Lanes and the Bell', from: 'From Market Place, Mondays to Saturdays', times: ['07.15', '09.15', '11.15', '13.15', '15.15', '17.30'], note: 'Six a day. The 17.30 is the last one up the hill; there is no coming back tonight.' },
    { number: '31', place: 'Wendling Fête Ground', via: 'Special service, Saturday only', from: 'From Market Place, Saturday 14 June only', times: ['13.00', '13.30', '14.00', '14.30', '15.00', '15.30'], note: 'Returning from the Vicarage Meadow at 17.00 and 18.00. Bowling for the pig not included in the fare.' },
    { number: '47', place: 'Cemetery Gates', via: 'via Gibbet Cross', from: 'From Railway Station, Mondays to Saturdays', times: ['09.45', '10.45', '11.45', '13.45', '14.45', '15.45'], note: 'Sundays, flowers carried free on the platform.' },
    { number: '47', place: 'Ashcombe Moor', via: 'Request stops beyond the cattle grid', from: 'From Railway Station, Mondays to Saturdays', times: ['08.20', '12.20', '16.20'], note: 'Beyond the grid, raise a hand clearly. Sheep have right of way.' },
    { number: '50', place: 'Private Hire', note: 'Outings, weddings and the darts team. Book at the garage, telephone Ashcombe 2140.' },
    { number: '', place: 'Duplicate', via: 'Please let the service bus load first', note: 'Runs a minute behind the service bus on market days and the last day of term.' },
    { number: '', place: 'Driver Under Instruction', note: 'Mr Pettifer’s third week. He will stop at every stop, including the ones nobody uses.' },
    { number: '', place: 'Depot', note: 'The Old Tannery. Fuel, wash, a mug of tea, home.' },
  ];
  const START = 4;
  return <><AlignedStudy slug="bus-blind" theme="dark">{" "}<main class="stage bb" id="bb" style={`--bb-frames: ${FRAMES.length}`}>{" "}<div class="bb-box bb-number" aria-hidden="true">{" "}<div class="bb-window">{" "}<div class="bb-roll" id="bb-number-roll">{" "}{FRAMES.map(frame => <div class="bb-frame"><span class="bb-digits"><span>{frame.number}</span></span></div>)}{" "}</div>{" "}</div>{" "}</div>{" "}<div class="bb-box bb-dest">{" "}<div class="bb-window" id="bb-window" tabindex="0" data-own-keys role="slider"
        aria-label="Destination blind" aria-valuemin="1" aria-valuemax={FRAMES.length} aria-valuenow={START + 1}
        aria-valuetext={FRAMES[START].place}>{" "}<div class="bb-roll" id="bb-roll">{" "}{FRAMES.map(frame => (
            <div class="bb-frame">{" "}<span class="bb-place"><span>{frame.place}</span></span>{" "}{frame.via && <span class="bb-via"><span>{frame.via}</span></span>}{" "}</div>
          ))}{" "}</div>{" "}</div>{" "}</div>{" "}<div class="bb-band" aria-hidden="true"></div>{" "}<section class="bb-card" aria-labelledby="bb-card-title">{" "}<h1 id="bb-card-title">Setting card, blind no. 7</h1>{" "}<p class="bb-card-sub">Ashcombe garage. Wind until the place is square in the glass; do not show a half frame to the public.</p>{" "}<ol class="bb-list" id="bb-list">{" "}{FRAMES.map((frame, index) => (
          <li><button type="button" data-frame={index} aria-pressed={index === START ? 'true' : 'false'}>{" "}<span class="bb-turns">{String(index * 3).padStart(2, '0')}</span>{" "}<span class="bb-no">{frame.number || '–'}</span>{" "}<span class="bb-name">{frame.place}</span>{" "}</button></li>
        ))}{" "}</ol>{" "}</section>{" "}<section class="bb-times" aria-live="polite" aria-label="Timetable for the place on the blind">{" "}{FRAMES.map((frame, index) => (
        <div class="bb-sheet" data-sheet={index} hidden={index !== START}>{" "}<p class="bb-route"><span class="bb-route-no">{frame.number || '–'}</span><span class="bb-route-to">{frame.times ? `to ${frame.place}` : frame.place}</span></p>{" "}{frame.from && <p class="bb-from">{frame.from}</p>}{" "}{frame.times && <ol class="bb-grid-times">{frame.times.map(time => <li>{time}</li>)}</ol>}{" "}<p class="bb-note">{frame.note}</p>{" "}</div>
      ))}{" "}</section>{" "}<p class="bb-fleet" aria-hidden="true">214</p>{" "}<div class="bb-crank">{" "}<svg class="bb-handle" id="bb-handle" viewBox="-5 -5 10 10" aria-hidden="true">{" "}<circle r="4.5" class="bb-boss" />{" "}<circle r="3.6" class="bb-ring" />{" "}<g id="bb-arm">{" "}<rect x="-0.45" y="-3.6" width="0.9" height="3.6" rx="0.45" class="bb-arm" />{" "}<circle cy="-3.1" r="0.85" class="bb-knob" />{" "}</g>{" "}<circle r="0.9" class="bb-hub" />{" "}</svg>{" "}<div class="bb-buttons">{" "}<button type="button" id="bb-up">Wind back</button>{" "}<button type="button" id="bb-down">Wind on</button>{" "}</div>{" "}<p class="bb-hint">Scroll on the blind, or use the arrow keys in it.</p>{" "}</div>{" "}<p class="bb-legal">Ashcombe &amp; District Motor Services Ltd, The Old Tannery, Ashcombe.<br />Seats 43. Standing 8 at the discretion of the conductor.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
