> [!definicao]
>
> O **Docker Manager** é uma tela do painel da Hostinger que roda Docker Compose para você.

> [!analogia] O elevador com ascensorista
>
> A escada continua ali, e quem sabe usar vai por ela. Mas dá para dizer "**terceiro andar**" e ser levado. O prédio é o mesmo.

```animacao
elevador-com-ascensorista-vps
```

## Ter o Docker Manager

Precisa de um VPS com o **modelo Docker**. Em um VPS com outro sistema, a troca em **OS & Panel** apaga a máquina. Se você já instalou o Docker na mão, siga pelo terminal.

## Criar um projeto

1. No VPS, abra **Docker Manager** e **Projects**.
2. Clique em **Compose**.
3. Dê um nome e forneça o Compose.
4. Cadastre as variáveis: `DOMINIO` e `SENHA_DO_BANCO`.
5. Confirme e acompanhe o log.

## O que muda no arquivo

O painel recebe o Compose, e não as suas pastas `api/` e `web/`. Então troque `build:` por **imagens prontas**, enviadas a um registro:

```yaml compose.yaml
services:
  api:
    image: ghcr.io/ana/recados-api:1.4.0
```

As imagens nascem no GitHub Actions. Veja o [tópico seguinte](/conceitos/deploy-no-vps-com-github-actions).

## No dia a dia

| Botão | Faz |
| --- | --- |
| **Open** | Abre o projeto no navegador |
| **Terminal** | Terminal dentro do contêiner, e não da máquina |
| **Restart** | Reinicia os contêineres |
| **Update** | Aplica mudanças do Compose e recria |
| **View logs** | Mostra o log |
| **Stop** | Para, sem apagar |
| **Delete** | Remove o projeto e os contêineres |

## Painel ou terminal?

| | Docker Manager | Terminal |
| --- | --- | --- |
| Começar | Mais rápido | Precisa aprender os comandos |
| Repetir em outra empresa | Não | Igual em qualquer VPS |
| Histórico das mudanças | Não fica no Git | O arquivo está no Git |

> [!sim] Guarde o Compose no Git mesmo assim
>
> O painel é onde você **usa**, e não onde guarda.

> [!nao] Mexer pelos dois lados
>
> Mudar pelo terminal um projeto criado no painel deixa a tela desatualizada. Escolha um.

> [!atencao] Imagem privada
>
> O painel precisa da credencial do registro. Sem ela, o erro é `denied` ou `unauthorized` ao baixar.
