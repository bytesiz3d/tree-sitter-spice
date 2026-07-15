// Spectre-style header comment
simulator lang=spectre
subckt inv in out vdd gnd
M1 (out in vdd vdd) pmos w=1u l=90n
M0 (out in gnd gnd) nmos w=0.5u l=90n
ends inv

ac stb=yes start=1 stop=1G dec=10 ; run an AC analysis
tran stop=10n $ transient sweep

R2 a<1> b:2 5.6k ; resistor with bus notation
V1 'node1' 0 1.0

.data sweepdata
+ vdd freq
+ 1.8 1meg
+ 1.6 2meg
.enddata