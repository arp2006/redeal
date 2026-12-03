pipeline{
    agent {
        docker {
            image 'node:20-bookworm'
            args '-v /var/run/docker.sock:/var/run/docker.sock:ro --group-add=951'
        }
    }
    options {
        timestamps()
        timeout(time: 10, unit: 'MINUTES')
        disableConcurrentBuilds()
    }
    stages {
        stage('Backend Tests') {
            steps {
                dir('backend') {
                    sh 'npm ci'
                    sh 'mkdir -p test-results'
                    sh 'npm run test:junit'
                }
            }
        }
        stage('Frontend Build') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npm run lint'
                    sh 'npm run build'
                }
            }
        }
        stage('Dependency Audit') {
            steps {
                dir('backend') {
                    sh 'npm audit --audit-level=high'
                }
                dir('frontend') {
                    sh 'npm audit --audit-level=high'
                }
            }
        }
        stage('Docker Build') {
            steps {
                sh 'apt-get update && apt-get install -y docker.io docker-compose-plugin'
                sh 'docker compose build -t redeal:latest .'
            }
        }
    }        
    post {
        always {
            junit 'backend/test-results/junit.xml'
        }
        success {
            echo 'ReDeal pipeline completed successfully.'
        }
        failure {
            echo 'ReDeal pipeline failed.'
        }
    }    
}