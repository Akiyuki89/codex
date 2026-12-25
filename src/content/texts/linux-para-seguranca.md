A maioria dos servidores atacados e das ferramentas de segurança roda Linux. Nesta área, você precisa saber como o sistema funciona **e** como ele falha.

## A base das duas áreas

- **Permissões:** SUID, capabilities, sudo mal configurado e pastas graváveis.
- **Processos:** quem é o pai, com qual usuário e com quais arquivos abertos.
- **Rede:** portas, `tcpdump` e regras de firewall.
- **Logs:** o que cada ação deixa registrado.
- **Isolamento:** namespaces, cgroups, AppArmor e SELinux.

## Dois caminhos

### Defesa

Endurecer, vigiar e responder: auditd, regras de detecção, análise de logs, gestão de correções e resposta a incidentes.

### Ataque autorizado

Encontrar a falha antes dos outros: reconhecimento, exploração e escalada de privilégio, com relatório no fim.

---

> [!atencao] Só com autorização por escrito
>
> Testar um sistema sem permissão é crime em muitos países, inclusive no Brasil, mesmo sem causar dano. Pratique em máquinas suas ou em ambientes feitos para isso.

## Se suspeitar de uma invasão

1. **Isole** a máquina da rede, sem desligar. A memória tem evidências.
2. **Preserve:** faça um snapshot do disco e copie os logs para fora.
3. **Não confie** nas ferramentas do próprio servidor, que podem ter sido trocadas.
4. **Troque** todos os segredos que passaram por ali.
5. **Reconstrua** do zero. Limpar não dá garantia.

```bash
sudo ss -tanp                                 # conexões estranhas?
ps auxf                                       # processos fora do lugar?
sudo find / -xdev -perm -4000 -type f         # SUID novo?
sudo grep -r . /etc/cron* /var/spool/cron     # agendamentos
sudo find /home /root -name authorized_keys -exec cat {} +
```

> [!sim] Onde praticar
>
> OverTheWire Bandit, para o terminal. Hack The Box e TryHackMe, para o resto.
