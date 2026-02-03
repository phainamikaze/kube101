load('ext://namespace', 'namespace_create', 'namespace_inject')
docker_build("poll-ui","./poll-ui/")
docker_build("poll-snapshot","./poll-snapshot/")
docker_build("poll-api","./poll-api/")


k8s_context('kind-lab')
k8s_yaml(namespace_inject(kustomize('./k8s'),'default'))
