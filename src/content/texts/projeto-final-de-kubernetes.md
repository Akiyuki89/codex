> [!analogia] A vistoria do Corpo de Bombeiros
>
> Ninguém pergunta se o prédio é bonito. Perguntam onde fica a saída, se o extintor está cheio e **quando foi o último treino**.

## Aplicação

- [ ] Imagem com versão, sem root e varrida.
- [ ] `requests` e limite de memória medidos, e não chutados.
- [ ] Readiness honesta e liveness que não olha o banco.
- [ ] Trata o `SIGTERM`, com `preStop`.
- [ ] Deploy sob carga com **zero** erro.

## Disponibilidade

- [ ] Duas réplicas ou mais, espalhadas por zona.
- [ ] PDB que protege **e** deixa a manutenção andar.
- [ ] HPA testado, com teto.
- [ ] Alguém já esvaziou uma máquina em horário comercial.

## Segurança

- [ ] API do cluster fora da internet aberta.
- [ ] Ninguém usa o administrador no dia a dia.
- [ ] Namespace em `restricted` e NetworkPolicy negando por padrão.
- [ ] Segredos em um cofre, com troca já ensaiada.

## Operação

- [ ] Tudo no Git, e o cluster igual a ele.
- [ ] Painel com erros, latência e tráfego.
- [ ] Alertas com runbook, e alguém para receber.
- [ ] Restauração do banco **ensaiada**, com o tempo anotado.
- [ ] Versão do cluster com suporte, e a próxima atualização marcada.
- [ ] O gasto tem dono e alerta.

## A prova final

> Peça a alguém que **não montou** o cluster para publicar uma versão, voltar atrás e achar um pod quebrado, só com a documentação.

Se a pessoa conseguiu, está pronto.

> [!dominio]
>
> O objetivo nunca foi "ter Kubernetes". Foi publicar com calma e **dormir à noite**.
