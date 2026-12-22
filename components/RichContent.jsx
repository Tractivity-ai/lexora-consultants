import Markdoc from '@markdoc/markdoc';
import React from 'react';

export function plainText(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(plainText).join(' ');
  const node = value?.node || value;
  if (!node) return '';
  return [node.attributes?.content || '', ...(node.children || []).map(plainText)].join(' ').trim();
}

function safeURL(value) {
  if (typeof value !== 'string') return undefined;
  return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(value) ? value : undefined;
}
function ContentImage({ src, alt, title }) {
  const url = safeURL(src);
  if (!url) return null;
  return <img src={url} alt={alt || ''} title={title || undefined} loading="lazy" decoding="async" />;
}
function ContentFigure({ src, alt, title }) {
  if (!safeURL(src)) return null;
  return <figure><ContentImage src={src} alt={alt} />{title && <figcaption>{title}</figcaption>}</figure>;
}
function ContentLink({ href, children, title }) {
  const url = safeURL(href);
  return url ? <a href={url} title={title}>{children}</a> : <span>{children}</span>;
}
function richNode(value) {
  return typeof value === 'string' ? Markdoc.parse(value) : value?.node;
}
export function getRichHeadings(value) {
  const headings = [];
  function visit(node) {
    if (node.type === 'heading') {
      headings.push({ id: 'article-section-' + (headings.length + 1), label: plainText(node).replace(/\s+/g, ' '), level: node.attributes.level });
    }
    node.children?.forEach(visit);
  }
  const node = richNode(value);
  if (node) visit(node);
  return headings;
}
export default function RichContent({ value, className, anchorHeadings = false }) {
  if (!value) return null;
  if (Array.isArray(value)) return value.map((paragraph, i) => <p key={i}>{paragraph}</p>);
  const node = richNode(value);
  if (!node) return null;
  let headingIndex = 0;
  const tree = Markdoc.transform(node, {
    tags: { underline: { render: 'u' } },
    nodes: {
      ...(anchorHeadings ? {heading: {
        ...Markdoc.nodes.heading,
        transform(node, config) {
          return new Markdoc.Tag('h' + node.attributes.level, { id: 'article-section-' + (++headingIndex) }, node.transformChildren(config));
        },
      }} : {}),
      image: { ...Markdoc.nodes.image, render: 'ContentImage' },
      paragraph: {
        ...Markdoc.nodes.paragraph,
        transform(node, config) {
          const children = node.transformChildren(config);
          if (children.length === 1 && children[0]?.name === 'ContentImage') {
            return new Markdoc.Tag('ContentFigure', children[0].attributes);
          }
          return new Markdoc.Tag('p', {}, children);
        },
      },
      link: { ...Markdoc.nodes.link, render: 'ContentLink' },
    }
  });
  return <div className={className}>{Markdoc.renderers.react(tree, React, { components: { ContentImage, ContentFigure, ContentLink } })}</div>;
}
