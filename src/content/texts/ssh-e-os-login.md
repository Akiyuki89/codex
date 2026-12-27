> [!definicao]
>
> O jeito moderno de entrar em uma VM junta duas peças: o **túnel do IAP**, que leva você até a máquina sem ela ter IP externo, e o **OS Login**, que decide pelo **IAM** quem pode entrar.

> [!analogia] O segurança que acompanha
>
> A sala não tem porta para a rua. Você chega à recepção, mostra o crachá, e um **segurança acompanha** você até lá por dentro. Ninguém distribui chave, e tudo fica no livro de visitas.

```animacao
seguranca-que-acompanha
```

## O jeito velho e o novo

| | Chave no servidor | OS Login com IAP |
| --- | --- | --- |
| IP externo na VM | Precisa | **Não precisa** |
| Porta 22 | Aberta para alguém | Só para a faixa do IAP |
| Quem entra | Quem tem o arquivo | Quem tem o papel |
| Pessoa saiu da empresa | Apagar em cada máquina | Um clique |
| Segundo fator | Não | Sim |

## Liberar

```hcl ssh.tf
# ligar para o projeto inteiro
resource "google_compute_project_metadata_item" "oslogin" {
  key   = "enable-oslogin"
  value = "TRUE"
}

# pode usar o túnel
resource "google_project_iam_member" "tunel" {
  project = "loja-prod"
  role    = "roles/iap.tunnelResourceAccessor"
  member  = "group:plantao@loja.example"
}

# pode entrar como usuário comum, sem sudo
resource "google_project_iam_member" "entrar" {
  project = "loja-prod"
  role    = "roles/compute.osLogin"
  member  = "group:plantao@loja.example"
}

# pode agir como a conta de serviço da VM
resource "google_service_account_iam_member" "entrar" {
  service_account_id = google_service_account.vm.name
  role               = "roles/iam.serviceAccountUser"
  member             = "group:plantao@loja.example"
}
```

Para quem precisa de `sudo`, troque por `roles/compute.osAdminLogin`. Falta a regra de firewall que aceita `35.235.240.0/20` na porta 22, mostrada em [firewall](/conceitos/firewall-do-gcp).

## Entrar

```bash
# terminal na VM, pelo túnel
gcloud compute ssh loja-web-1 --zone=southamerica-east1-a --tunnel-through-iap

# copiar um arquivo
gcloud compute scp ./relatorio.csv loja-web-1:/tmp/ \
  --zone=southamerica-east1-a --tunnel-through-iap

# usar um banco que roda na VM, como se estivesse no seu computador
gcloud compute start-iap-tunnel loja-web-1 5432 \
  --local-host-port=localhost:5432 --zone=southamerica-east1-a
```

> [!atencao] Erro 4003 ou "failed to connect to backend"
>
> O túnel abriu, mas a máquina não respondeu. Quase sempre falta a regra de firewall para a faixa do IAP, ou o programa não está escutando naquela porta.

> [!atencao] Erro 4033 ou "not authorized"
>
> Falta o papel do túnel. O outro papel só entra em cena depois.

> [!nao] Uma VM bastião com porta 22 aberta
>
> Era a solução de antes: uma máquina exposta que dá acesso às outras. Ela custa, precisa de correções e é alvo. O túnel do IAP faz o mesmo sem máquina nenhuma, e não cobra a mais por isso.

> [!dominio]
>
> Quem consegue entrar em uma VM consegue pedir o token da **conta de serviço** dela. Por isso o papel `serviceAccountUser` é exigido, e por isso uma VM com conta poderosa merece o mesmo cuidado que a própria conta.
