import java.io.*;
import java.util.*;

public class Brute {
    static int solve(int[] w, int[] v, int cap) {
        int n = Math.min(w.length, v.length), best = 0;
        for (int mask = 0; mask < (1 << n); mask++) {
            int weight = 0, value = 0;
            for (int i = 0; i < n; i++)
                if (((mask >> i) & 1) == 1) { weight += w[i]; value += v[i]; }
            if (weight <= cap) best = Math.max(best, value);
        }
        return best;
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
            out.append(String.valueOf(solve(ints(f[0]), ints(f[1]), Integer.parseInt(f[2].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
