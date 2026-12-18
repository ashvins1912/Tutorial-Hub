import java.io.*;
import java.util.*;

public class Brute {
    static int[] solve(String s) {
        int n = s.length();
        if (n == 0) return new int[0];
        int[] best = null;
        for (int mask = 0; mask < (1 << (n - 1)); mask++) {
            int[] pid = new int[n];
            int p = 0;
            for (int i = 0; i < n; i++) {
                pid[i] = p;
                if (i < n - 1 && ((mask >> i) & 1) == 1) p++;
            }
            int[] first = new int[26];
            Arrays.fill(first, -1);
            boolean ok = true;
            for (int i = 0; i < n && ok; i++) {
                int c = s.charAt(i) - 'a';
                if (first[c] == -1) first[c] = pid[i];
                else if (first[c] != pid[i]) ok = false;
            }
            if (ok) {
                int[] sz = new int[pid[n - 1] + 1];
                for (int v : pid) sz[v]++;
                if (best == null || sz.length > best.length) best = sz;
            }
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
            out.append(format(solve(f[0]))).append('\n');
        }
        System.out.print(out);
    }
}
