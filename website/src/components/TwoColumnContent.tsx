/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx, Fragment } from '@0001-labs/docs-kit/jsx-runtime';
import Columns from '@0001-labs/docs-kit/layout/Columns';

export default async function TwoColumnContent(ctx: Ctx<any>) {
  return <><Columns><ctx.Slot /><Fragment slot="right-sidebar"><ctx.Slot name="right-sidebar" /></Fragment></Columns></>;
}
