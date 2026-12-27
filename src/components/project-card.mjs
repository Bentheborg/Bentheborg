import { cardSvg, text, thumbnail, outlineLabel, wrapText } from '../svg-utils.mjs';
import { projectStatuses } from '../data.mjs';

function describe(project) {
  return `${project.description} ${projectStatuses[project.status].label}. Image: ${project.imageKind}.`;
}

function lines(t, project, card, x, width) {
  return wrapText(t, project.description, card.bodySize, width).map((line, index) =>
    text(t, x, card.descriptionY + index * card.lineHeight, line, card.bodySize, t.muted)).join('');
}

export function mobileProjectCard(t, project) {
  const card = t.mobileProjectCard;
  const [width] = t.dimensions.mobileProject;
  return cardSvg(t, t.dimensions.mobileProject, project.title, describe(project),
    thumbnail(t, `projects/${project.image}`, 16, 16, card.thumbnailWidth, card.thumbnailHeight) +
    text(t, card.textX, card.titleY, project.title, card.titleSize, t.text, 'font-weight="600"') +
    lines(t, project, card, card.textX, width - card.textX - 16) +
    text(t, card.textX, card.tagsY, project.tags.join(' · '), card.tagSize, t.accent));
}

export function projectCard(t, project) {
  const card = t.projectCard;
  const [width] = t.dimensions.project;
  const inset = t.card.gutter + t.card.padding;
  const innerWidth = width - inset * 2;
  const status = projectStatuses[project.status];
  let tagX = inset;
  const tags = project.tags.map(tag => {
    const label = outlineLabel(t, tagX, card.tagsY, tag, card.tagSize);
    tagX += label.width + t.labels.gap;
    return label.markup;
  }).join('');
  const tone = project.status === 'commercial' ? 'bronze' : 'muted';
  return cardSvg(t, t.dimensions.project, project.title, describe(project),
    thumbnail(t, `projects/${project.image}`, inset, inset, innerWidth, card.thumbnailHeight) +
    text(t, inset, card.titleY, project.title, card.titleSize, t.text, 'font-weight="600"') +
    lines(t, project, card, inset, innerWidth) + tags +
    outlineLabel(t, inset, card.statusY, status.label, card.tagSize, status.icon, tone).markup);
}
