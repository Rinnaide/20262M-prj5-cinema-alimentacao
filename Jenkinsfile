pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        timestamps()
    }

    environment {
        APP_NAME = 'microservico-alimentacao'
    }

    stages {

        stage('Checkout GitHub') {
            steps {
                checkout([
                    $class: 'GitSCM',
                    branches: [[name: '*/main']],
                    userRemoteConfigs: [[
                        url: 'https://github.com/Rinnaide/20262M-prj5-cinema-alimentacao.git'
                    ]]
                ])
            }
        }

        stage('Fetch Secrets - Infisical') {
            steps {
                withCredentials([
                    string(
                        credentialsId: 'tokenpedrocinema',
                        variable: 'INFISICAL_TOKEN'
                    )
                ]) {
                        sh '''
                            set +x
                            set -eu
                            umask 077
                            rm -f .env
                        
                            npx -y @infisical/cli export \
                                --env="dev" \
                                --path="/alimentacao" \
                                --token="$INFISICAL_TOKEN" \
                                > .env
                        
                            test -s .env || { echo "ERRO: .env vazio."; exit 1; }
                        
                            echo "Variáveis carregadas:"
                            cut -d= -f1 .env
                        '''
                }
            }
        }

        stage('Validar Docker Compose') {
            steps {
                sh '''
                    set -eu
                    docker compose config --quiet
                    echo "Docker Compose validado."
                '''
            }
        }

        stage('Construir Imagem Docker') {
            steps {
                sh '''
                    set -eu
                    docker compose build
                    echo "Imagem Docker construída."
                '''
            }
        }

        stage('Deploy Docker') {
            steps {
                sh '''
                    set -eu
                    docker compose down --remove-orphans || true
                    docker rm -f "$APP_NAME" || true
                    docker compose up -d --no-build --force-recreate
                    echo "Deploy executado."
                '''
            }
        }

        stage('Verificar Container') {
            steps {
                sh '''
                    set -eu
                    echo "Verificando container... (aguardando 60s)"
                    sleep 5 # Pequena pausa para o container estabilizar

                    # Loop para aguardar o status "healthy"
                    for i in $(seq 1 12); do
                        HEALTH_STATUS=$(docker inspect --format '{{.State.Health.Status}}' "$APP_NAME")
                        echo "Status atual: $HEALTH_STATUS"
                        if [ "$HEALTH_STATUS" = "healthy" ]; then
                            echo "Container está saudável."
                            break
                        fi
                        if [ "$i" -eq 12 ]; then
                            echo "ERRO: Timeout. Container não ficou saudável a tempo."
                            docker compose logs --tail=50 "$APP_NAME" || true
                            exit 1
                        fi
                        sleep 5
                    done

                    echo "Container em execução e saudável."
                    docker compose ps
                '''
            }
        }
    }

    post {
        success {
            echo '''
            ====================================
             MICROSERVIÇO ALIMENTAÇÃO
             DEPLOY EXECUTADO COM SUCESSO
             PORTA: 7513
            ====================================
            '''
        }

        failure {
            echo '''
            ====================================
             MICROSERVIÇO ALIMENTAÇÃO
             FALHA NA EXECUÇÃO DO PIPELINE
            ====================================
            '''
        }
    }
}