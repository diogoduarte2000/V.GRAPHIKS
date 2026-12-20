import { defineField, defineType } from 'sanity'
export const project = defineType({
  name: 'project', title: 'Projeto', type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Título', type: 'string', validation: rule => rule.required() }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title' }, validation: rule => rule.required() }),
    defineField({ name: 'description', title: 'Descrição', type: 'text', rows: 3, validation: rule => rule.required() }),
    defineField({ name: 'cover', title: 'Capa', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'projectType', title: 'Tipo de projeto', type: 'string', initialValue: 'website', options: { list: [{ title: 'Websites', value: 'website' }, { title: 'Logótipos', value: 'logo' }, { title: 'Identidade visual', value: 'identity' }], layout: 'radio' }, validation: rule => rule.required() }),
    defineField({ name: 'clientType', title: 'Origem', type: 'string', initialValue: 'concept', options: { list: [{ title: 'Cliente real', value: 'client' }, { title: 'Projeto conceptual', value: 'concept' }], layout: 'radio' }, validation: rule => rule.required() }),
    defineField({ name: 'category', title: 'Descrição curta da área', type: 'string', description: 'Ex.: Advocacia empresarial, Turismo em Lisboa ou Tours em Luanda.' }),
    defineField({ name: 'year', title: 'Ano', type: 'number', initialValue: 2026, validation: rule => rule.integer().min(1900).max(2100) }),
    defineField({ name: 'lead', title: 'Frase de abertura do caso de estudo', type: 'string', description: 'Uma frase curta que explica a ideia principal.' }),
    defineField({ name: 'challenge', title: 'O desafio', type: 'text', rows: 3 }),
    defineField({ name: 'approach', title: 'A abordagem', type: 'text', rows: 3 }),
    defineField({ name: 'design', title: 'Direção visual', type: 'text', rows: 3 }),
    defineField({ name: 'validation', title: 'O que foi revisto ou testado', type: 'text', rows: 3, description: 'Descreve apenas verificações feitas; não inventes testes com utilizadores.' }),
    defineField({ name: 'steps', title: 'Três etapas do processo', type: 'array', of: [{ type: 'string' }], validation: rule => rule.max(3) }),
    defineField({ name: 'outcome', title: 'Resultado', type: 'text', rows: 3 }),
    defineField({ name: 'url', title: 'Link do site final', type: 'string', description: 'Só para websites. Ex.: /projects/forma/ ou https://exemplo.com', hidden: ({ document }) => document?.projectType !== 'website', validation: rule => rule.custom((value, context) => {
      if (context.document?.projectType !== 'website') return true
      if (!value) return 'Indica o endereço do website.'
      try { const url = new URL(value, 'https://portfolio.example'); return ['http:', 'https:'].includes(url.protocol) && (value.startsWith('/') && !value.startsWith('//') || /^https?:\/\//.test(value)) ? true : 'Usa um caminho /projects/... ou um URL HTTP/HTTPS.' } catch { return 'URL inválido.' }
    }) }),
    defineField({ name: 'socialLinks', title: 'Redes sociais', type: 'object', description: 'Cada ligação só aparece no site quando o campo está preenchido.', fields: [
      defineField({ name: 'instagram', title: 'Instagram', type: 'url' }),
      defineField({ name: 'x', title: 'X / Twitter', type: 'url' }),
      defineField({ name: 'behance', title: 'Behance', type: 'url' }),
    ] }),
    defineField({ name: 'featured', title: 'Mostrar em Projetos Selecionados', type: 'boolean', initialValue: true }),
    defineField({ name: 'order', title: 'Ordem', type: 'number', initialValue: 0, validation: rule => rule.integer() }),
  ],
  orderings: [{ title: 'Ordem no portefólio', name: 'portfolioOrder', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'projectType', media: 'cover' }, prepare: ({ title, subtitle, media }) => ({ title, subtitle: ({ website: 'Website', logo: 'Logótipo', identity: 'Identidade visual' })[subtitle] || 'Projeto', media }) },
})
