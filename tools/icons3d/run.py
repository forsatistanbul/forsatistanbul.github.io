import sys;sys.path.insert(0,'/tmp/ic')
import lib,objs
res,spp=int(sys.argv[1]),int(sys.argv[2])
for n in sys.argv[3:]:lib.reset(res,spp);getattr(objs,n)();lib.go(n)
