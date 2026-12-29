> [!definicao]
>
> **Segurança na nuvem** é proteger recursos que rodam na infraestrutura de outra empresa. O provedor garante o que é **dele**. O que você **configura** é responsabilidade sua.

> [!analogia] A quadra alugada
>
> Você aluga a **quadra** do clube para o aniversário. O clube cuida da **luz**, do piso e do muro. Mas quem decide para quem dar a **pulseira** é você. Quem esqueceu o **portão lateral** aberto foi você. Se deixou a caixa de presentes na calçada, não adianta reclamar do muro, que está **perfeito**. E, se alguém acender os refletores a noite toda, a **conta** chega no seu nome.

```animacao
quadra-alugada-cy
```

## Quem cuida do quê

| | Máquina virtual | Banco gerenciado | Programa pronto |
| --- | --- | --- | --- |
| Prédio, energia, disco | Provedor | Provedor | Provedor |
| Sistema operacional | **Você** | Provedor | Provedor |
| Correções do serviço | **Você** | Provedor | Provedor |
| Quem acessa | **Você** | **Você** | **Você** |
| Os dados | **Você** | **Você** | **Você** |

As duas últimas linhas nunca mudam. Os detalhes por provedor estão em [Azure](/conceitos/responsabilidade-compartilhada-no-azure) e [Google Cloud](/conceitos/responsabilidade-compartilhada-no-gcp).

## Os cinco enganos que mais aparecem

| Engano | Como aparece | Como corrigir |
| --- | --- | --- |
| Armazenamento **público** sem querer | Verificador de configuração, aviso do provedor | Bloqueio público na **conta inteira** |
| Chave de acesso fixa, vazada | Uso de lugar novo, gasto subindo | Credencial temporária; [revogar](/conceitos/segredos-fora-do-codigo) já |
| Administrador sem MFA forte | Relatório de contas | [Passkey](/conceitos/mfa-e-passkeys) obrigatória |
| Porta de administração aberta ao mundo | Regra com origem `0.0.0.0/0` | VPN ou acesso intermediado |
| Permissão “tudo em tudo” | Política com asteriscos | Só o que o log mostra em uso |

Nenhum deles é uma falha do provedor. São **configurações**.

## A primeira hora de uma conta nova

**Antes de criar qualquer coisa**

```fluxo
Conta raiz: passkey, guardar, não usar
Entrar por login único, com papéis
Ligar o registro de auditoria em todas as regiões
Mandar o registro para uma conta separada
Bloquear acesso público na conta inteira
Alerta de gasto com valor baixo
```

O alerta de gasto pega uma situação clássica: alguém com a sua chave liga máquinas caras em uma região que você **nunca** usou. Bloqueie também as regiões que não usa.

## Separar para conter

Uma conta, ou projeto, para cada ambiente: produção, teste, registro e segurança. Assim, uma chave de teste vazada não alcança as notas dos alunos.

| Conta | Quem entra |
| --- | --- |
| Produção | Automação. Pessoas, só por exceção com prazo |
| Teste | Equipe |
| Registro | Só acrescenta. Ninguém apaga |

## Conferir sempre, e no código

A configuração muda todo dia, por clique. Duas redes de proteção:

- **Infraestrutura como código:** cada mudança passa por revisão, como qualquer programa
- **Verificador de configuração:** compara o que existe com uma lista de boas práticas, como os [CIS Benchmarks](/conceitos/cis-benchmarks)

- [ ] Sei listar tudo que é **público**, e cada item tem um motivo
- [ ] Nenhuma chave fixa com mais de 90 dias
- [ ] As contas raiz dispararam alerta no último teste
- [ ] O backup está em **outra** conta
- [ ] Alguém recebe e lê os avisos do provedor

> [!nao] Confiar na nuvem “porque é grande”
>
> O muro é ótimo. O que vaza é o balde esquecido aberto e a chave no repositório. Tamanho do provedor não conserta configuração.

> [!atencao] A rede interna também não é confiável
>
> “Está na rede privada” costuma encerrar a conversa cedo demais. Uma aplicação invadida já está **dentro** dela. Peça identidade em cada acesso, como em [Zero Trust](/conceitos/zero-trust).
