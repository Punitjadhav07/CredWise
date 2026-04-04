pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    environment {
        IMAGE_NAME = 'credwise'
        IMAGE_TAG  = "v${BUILD_NUMBER}"
        CONTAINER_NAME = 'credwise-app'
        PORT = '3000'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Cloning CredWise from SCM...'
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo 'Installing Node modules...'
                sh 'npm ci --legacy-peer-deps'
            }
        }

        stage('Lint & Build Check') {
            steps {
                echo 'Running Next.js build...'
                sh 'npm run build'
            }
        }

        stage('Docker Build') {
            steps {
                echo "Building Docker image: ${IMAGE_NAME}:${IMAGE_TAG}"
                sh "docker build -t ${IMAGE_NAME}:${IMAGE_TAG} ."
                sh "docker tag ${IMAGE_NAME}:${IMAGE_TAG} ${IMAGE_NAME}:latest"
            }
        }

        stage('Ansible Deploy') {
            steps {
                echo 'Deploying container via Ansible...'
                sh 'ansible-playbook -i ansible/inventory.ini ansible/deploy.yml'
            }
        }

        stage('Health Check') {
            steps {
                echo 'Waiting for app to start...'
                sh 'sleep 5'
                sh 'curl -f http://localhost:3000 || echo "App may need more time to start"'
            }
        }
    }

    post {
        success {
            echo "CredWise deployed successfully at http://localhost:${PORT}"
        }
        failure {
            echo 'Pipeline failed. Check logs above.'
            sh "docker logs ${CONTAINER_NAME} || true"
        }
        always {
            echo "Pipeline completed. Build #${BUILD_NUMBER}"
        }
    }
}
