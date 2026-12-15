pipeline {
    agent none
    options {
        timestamps()
        timeout(time: 10, unit: 'MINUTES')
        disableConcurrentBuilds()
    }
    environment {
        IMAGE_TAG = "${env.BUILD_NUMBER}"
    }
    stages {
        stage('CI') {
            agent {
                docker {
                    image 'arp2006/redeal-jenkins-agent:node20'
                    args '-v /var/run/docker.sock:/var/run/docker.sock:ro --group-add=951'
                }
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
                        dir('backend') { sh 'npm audit --audit-level=high' }
                        dir('frontend') { sh 'npm audit --audit-level=high' }
                    }
                }
                stage('Docker Build') {
                    steps {
                        sh 'docker build -t "arp2006/redeal-backend:$IMAGE_TAG" ./backend'
                    }
                }
                stage('Docker Push') {
                    steps {
                        withCredentials([usernamePassword(
                            credentialsId: 'dockerhub-creds',
                            usernameVariable: 'DOCKERHUB_USERNAME',
                            passwordVariable: 'DOCKERHUB_TOKEN'
                        )]) {
                            sh '''
                                set +x
                                trap 'docker logout > /dev/null 2>&1 || true' EXIT
                                printf '%s' "$DOCKERHUB_TOKEN" | docker login -u "$DOCKERHUB_USERNAME" --password-stdin
                                docker push "arp2006/redeal-backend:$IMAGE_TAG"
                                docker tag "arp2006/redeal-backend:$IMAGE_TAG" arp2006/redeal-backend:latest
                                docker push arp2006/redeal-backend:latest
                            '''
                        }
                    }
                }
            }
            post {
                always {
                    script {
                        if (fileExists('backend/test-results/junit.xml')) {
                            junit 'backend/test-results/junit.xml'
                        } else {
                            echo 'JUnit report was not generated.'
                        }
                    }
                }
            }
        }

        stage('Deploy') {
            agent { label 'deploy' }
            steps {
                sshagent(credentials: ['ubuntu-deploy-key']) {
                    sh '''
                        set -e
                        hostname -i
                        echo "Deploying build ${IMAGE_TAG} to Ubuntu..."
                        ssh \
                            -o BatchMode=yes -o StrictHostKeyChecking=yes jenkins@192.168.122.21 \
                            "bash /home/arp/redeal-deploy/deploy.sh ${IMAGE_TAG}"
                    '''
                }
            }
        }
    }
    post {
        success { echo 'ReDeal pipeline completed successfully.' }
        failure { echo 'ReDeal pipeline failed.' }
    }
}