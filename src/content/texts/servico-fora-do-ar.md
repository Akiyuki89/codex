Não assuma que o problema é "o servidor". Comece de **dentro para fora** e pare na primeira camada que falhar.

```animacao
diagnostico-por-camadas
```

## 1. O processo está rodando?

```bash
systemctl status minha-api
journalctl -u minha-api -n 100 --no-pager
```

Se não está, o motivo quase sempre aparece nos logs: variável ausente, porta em uso, permissão ou dependência fora do ar.

## 2. A porta está aberta?

```bash
sudo ss -tlnp | grep 3000
```

Processo vivo e sem porta: ele travou na inicialização ou escuta em **outra** porta. Se aparece `127.0.0.1:3000`, só a própria máquina consegue acessar.

## 3. Responde localmente?

```bash
curl -v http://127.0.0.1:3000/health
```

Se responde aqui e não de fora, a aplicação está bem. O problema está no caminho.

## 4. E de fora?

```bash
curl -v https://api.exemplo.com/health    # DNS, TLS e proxy
getent hosts api.exemplo.com              # o nome aponta para o lugar certo?
sudo ufw status                           # a porta está liberada?
sudo nginx -t                             # a configuração do proxy é válida?
```

Na nuvem, veja também o *security group* e a saúde dos alvos no balanceador.

## O que o código de erro conta

- **502:** o proxy falou com a aplicação e deu errado, ou ela nem aceitou a conexão. Em geral, está fora do ar ou caiu no meio da resposta.
- **503:** ninguém disponível para atender. Todas as instâncias estão marcadas como ruins, ou há limite de carga.
- **504:** a aplicação demorou mais do que o proxy espera.

Para um 502 no nginx, o log diz o motivo exato: `sudo tail /var/log/nginx/error.log`.

> [!sim] Prove antes de corrigir
>
> Escreva a frase completa: "o `/health` responde em `127.0.0.1` e falha pelo domínio, e o log do nginx mostra *connection refused* na porta 3001". A correção fica óbvia: o proxy aponta para a porta errada.

> [!nao] Reiniciar todos os serviços por tentativa
>
> Pode até voltar, mas você não saberá qual era o problema, e derrubou o que estava funcionando.
