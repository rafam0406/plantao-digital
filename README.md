# Plantão Digital — Escala 24/72

Plantão Digital é uma aplicação web acadêmica para organizar escalas pessoais de trabalho no regime 24 horas de plantão e 72 horas de descanso. A proposta é facilitar a visualização da rotina de profissionais que trabalham em escalas, sem utilizar dados de órgãos públicos ou sistemas oficiais.

## Objetivos

- Aplicar fundamentos de desenvolvimento web em um problema do cotidiano.
- Calcular automaticamente os inícios dos plantões a partir de uma data de referência.
- Permitir o registro, a consulta e a exportação de horas extras.
- Desenvolver uma interface responsiva, simples e organizada.

## Funcionalidades

- Calendário mensal com navegação entre meses.
- Configuração da escala a partir de qualquer data de início de plantão conhecida.
- Indicadores de plantões iniciados, dias sem início de plantão, horas regulares e horas extras.
- Registro e exclusão de horas extras com descrição opcional.
- Exportação dos registros mensais em CSV.
- Persistência local no navegador, por meio de `localStorage`.

## Tecnologias utilizadas

- **HTML5:** estrutura e formulários.
- **CSS3:** layout responsivo, estilos e adaptação a diferentes tamanhos de tela.
- **JavaScript:** cálculos, eventos, manipulação do DOM, armazenamento local e exportação.
- **Node.js:** execução de testes automatizados da lógica de calendário.
- **Git/GitHub:** versionamento e apresentação do portfólio.

## Como executar

1. Baixe ou clone o repositório.
2. Abra o arquivo `index.html` em um navegador moderno.
3. Informe uma data conhecida de início de plantão e selecione **Atualizar escala**.
4. Navegue pelo calendário e utilize o formulário para registrar horas extras.

Para executar os testes, com Node.js instalado:

```bash
node --test tests/schedule.test.cjs
```

## Como funciona a escala

A cada plantão de 24 horas, seguem-se 72 horas de descanso. Portanto, os inícios de plantão se repetem a cada quatro dias. A lógica calcula a diferença de dias entre uma data e a referência: quando a diferença é divisível por quatro, a data é marcada como início de plantão.

O calendário mostra o **dia de início** do plantão. Um plantão de 24 horas pode atravessar dois dias civis; os dias sem início de plantão não representam necessariamente dias civis inteiramente livres. As horas regulares exibidas são a quantidade de plantões iniciados no mês multiplicada por 24, e não um apuramento de folha de pagamento.

## Organização do código

```text
plantao-digital/
  index.html       # Interface da aplicação
  styles.css       # Estilos e layout responsivo
  schedule.js      # Regras de cálculo e exportação
  app.js           # Interface, eventos e armazenamento
  tests/           # Testes automatizados da lógica
  README.md        # Documentação do projeto
```

## Limitações e privacidade

Este é um projeto acadêmico de organização pessoal, não um sistema oficial de gestão de pessoal. Não envia informações para servidores, não possui cadastro de equipes, e os registros ficam no dispositivo e navegador utilizados. Limpar os dados do navegador pode apagar os registros. O CSV permite salvar uma cópia dos registros mensais. Não insira dados sensíveis, nomes de terceiros ou informações operacionais.

## Possíveis melhorias

- Registro de férias e trocas de plantão.
- Configuração de outros regimes de escala.
- Exportação do calendário e sincronização opcional com agendas.

Projeto desenvolvido com apoio de ferramentas de IA para fins acadêmicos e de aprendizagem.
