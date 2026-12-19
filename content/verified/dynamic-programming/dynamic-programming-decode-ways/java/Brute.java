import java.io.*;
import java.util.*;

public class Brute {
    static int go(String s, int i) {
        int n = s.length();
        if (i == n) return 1;
        if (s.charAt(i) == '0') return 0;
        int total = go(s, i + 1);
        if (i + 1 < n) {
            int v = Integer.parseInt(s.substring(i, i + 2));
            if (v >= 10 && v <= 26) total += go(s, i + 2);
        }
        return total;
    }

    static int solve(String s) {
        return go(s, 0);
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
            out.append(String.valueOf(solve(f[0]))).append('\n');
        }
        System.out.print(out);
    }
}
