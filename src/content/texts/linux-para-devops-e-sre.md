Aqui o Linux deixa de ser o ambiente e passa a ser o **produto**. A trilha inteira interessa, e o peso maior fica em automação e diagnóstico.

## Em que se aprofundar

- **systemd:** units, dependências, limites e timers.
- **Rede:** rotas, DNS, firewall, balanceamento e TLS.
- **Automação:** Terraform, Ansible e imagens prontas.
- **Observabilidade:** métricas, alertas por impacto e PSI.
- **Performance:** método USE, `perf` e eBPF.
- **Contêineres por dentro:** a base para entender o Kubernetes.
- **Recuperação:** backup testado, quórum e plano de desastre.

## DevOps e SRE

### DevOps

É uma forma de trabalhar que aproxima quem desenvolve de quem opera, com entrega contínua e responsabilidade compartilhada.

### SRE

É uma forma de praticar isso com engenharia: metas de confiabilidade (SLO), orçamento de erro e menos trabalho manual.

---

## Hábitos que valem mais que ferramentas

- **Escreva runbooks:** a próxima pessoa pode ser você, às 3h da manhã.
- **Automatize na segunda vez:** a primeira ensina, e a segunda já é desperdício.
- **Teste a recuperação:** restaure backups e derrube servidores de propósito.
- **Desconfie da média:** olhe o p95 e o p99.

> [!sim] Laboratório
>
> Três VMs: duas com a aplicação e uma com o balanceador, tudo criado por código. Desligue uma com carga rodando e veja quantas requisições falham. Repita até chegar a zero.

> [!nao] Começar pelo Kubernetes
>
> Sem entender processo, rede e cgroup, todo erro do cluster parece mágica. O caminho curto passa pelo Linux.
