## Definição

> [!definicao]
>
> **SRE** é uma disciplina criada no Google que trata a **operação como um problema de engenharia de software**: medir a confiabilidade, automatizar o repetitivo e aprender com as falhas.

## Como funciona

- **SLOs:** definem quão confiável o serviço precisa ser.
- **Orçamento de erro:** quanto pode falhar antes de priorizar a estabilidade.
- **Menos trabalho manual:** automatizar o que se repete, chamado de *toil*.
- **Aprendizado:** analisar cada falha importante sem buscar culpados.

O [DevOps](/conceitos/devops) é a cultura. O SRE é uma forma concreta de colocá-la em prática.

## Exemplo

Toda madrugada, alguém reinicia um serviço travado. O time de SRE automatiza o reinício, investiga a causa e corrige o vazamento de memória. O plantão volta a dormir.

## Quando usar

> [!sim] Use quando
>
> O sistema é crítico e a operação manual não acompanha o crescimento.

> [!nao] Erro comum
>
> Dar o nome de SRE ao time de plantão, sem tempo para automatizar.
