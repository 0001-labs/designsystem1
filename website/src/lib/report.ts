import { postReport } from '../../../../../System/parts/issues/post-report';
import { wakeReport } from '../../../../../System/parts/issues/report-wake';

export const startOwnerReport = (version: string) => wakeReport({
  rightClick: true,
  load: async () => {
    const [{ createPlainEditor }, { startReport }] = await Promise.all([import('@0001-labs/aa'), import('../../../../../System/parts/issues/report-sheet'), import('../../../ds1/1-root/overlay.css')]);
    return startReport({ nonModal: true, rightClick: true, tones: true, createPlainEditor, version, send: draft => postReport('/api/report', draft) });
  },
});
