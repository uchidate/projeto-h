# Como colaborar

## Issues

Use os formulários em **Issues → New issue** para relatar bugs, sugerir melhorias ou fazer perguntas. Novas issues entram com a label `triagem`; o processo de classificação e prioridade está em [`.github/TRIAGEM.md`](.github/TRIAGEM.md).

Não publique senhas, tokens ou dados pessoais. Para vulnerabilidades, use o canal privado descrito em [`SECURITY.md`](SECURITY.md).

## Pull requests

Para mudanças maiores, abra uma issue antes para alinhar o escopo. Ao criar um pull request:

- explique o que muda e por quê;
- vincule a issue relacionada; use `Closes #123` se o PR deve encerrá-la;
- preencha a seção de impacto em produção do template;
- informe os testes executados e não inclua segredos ou dados pessoais.

O template do GitHub já orienta essas informações. Quando aplicável, rode `npm run quality:quick` e `npm test` antes de enviar.

## Uso do código

O repositório está disponível para consulta, mas não possui licença que autorize uso, cópia ou redistribuição do código. Consulte o aviso no [`README.md`](README.md).
