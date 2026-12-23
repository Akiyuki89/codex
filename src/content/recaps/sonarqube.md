## analise-com-sonarqube
- Lê o código sem executá-lo e aponta defeitos, vulnerabilidades e trechos difíceis de manter.
- O scanner precisa do histórico completo do Git, e a cobertura vem de um relatório dos seus testes.
- Não substitui teste nem revisão.

## quality-gate
- Resume a análise em aprovado ou reprovado. O padrão olha o código novo.
- Cobertura diz que a linha rodou, e não que o resultado foi conferido.
- Há falsos positivos: alguém precisa avaliar.
