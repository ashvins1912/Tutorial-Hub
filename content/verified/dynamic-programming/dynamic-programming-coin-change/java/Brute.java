import java.io.*;
import java.util.*;

public class Brute {
    static final int INF = 1000000;

    static int best(int[] coins, int a) {
        if (a == 0) return 0;
        int r = INF;
        for (int c : coins) {
            if (c <= a) {
                int s = best(coins, a - c);
                if (s < INF) r = Math.min(r, 1 + s);
            }
        }
        return r;
    }

    static int solve(int[] coins, int amount) {
        int r = best(coins, amount);
        return r >= INF ? -1 : r;
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(String.valueOf(solve(ints(f[0]), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
