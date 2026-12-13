/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import DocPage from '@0001-labs/docs-kit/layout/DocPage';
import Heading from './components/Heading';
import MyHead from './components/MyHead';
import MyHeader from './components/MyHeader';
import MySidebar from './components/MySidebar';
import TwoColumnContent from './components/TwoColumnContent';
import Layout from './layouts/Layout';

export default function DesignSystemDocPage(ctx: Ctx) {
  return <DocPage systemTheme components={{ Head: MyHead, Header: MyHeader, Sidebar: MySidebar, PageFrame: Layout, TwoColumnContent, PageTitle: Heading }}>{ctx.props.children}</DocPage>;
}
