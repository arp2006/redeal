pipeline{
    agent {
        docker {
            image 'node:20-bookworm'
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
                    sh 'npm test'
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
    }        
    post {
        success {
            echo 'ReDeal pipeline completed successfully.'
        }
        failure {
            echo 'ReDeal pipeline failed.'
        }
    }    
}