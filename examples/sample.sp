* Simple RC low-pass filter example
.subckt rc_filter in out gnd
R1 in out 1k
C1 out gnd 100n
.ends rc_filter

Vin in 0 DC 5 AC 1 SIN(0 5 1k)
X1 in out 0 rc_filter
.model DMOD D (IS=1e-14 N=1.0)

.param vdd=1.8 freq=1MEG
.include "models.lib"

.control
run
plot v(out)
.endc

.ac dec 10 1 1meg
.tran 1n 100n
+ uic

.meas tran vmax max v(out) from=0 to=100n

.if (vdd > 1.5)
.param mode="fast"
.else
.param mode="slow"
.endif

.end
