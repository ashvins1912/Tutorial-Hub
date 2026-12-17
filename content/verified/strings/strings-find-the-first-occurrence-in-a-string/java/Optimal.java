import java.io.*;

public class Optimal {
    static int solve(String haystack, String needle) {
        int m = needle.length();
        int[] fail = new int[m];
        int k = 0;
        for (int i = 1; i < m; i++) {
            while (k > 0 && needle.charAt(i) != needle.charAt(k)) k = fail[k - 1];
            if (needle.charAt(i) == needle.charAt(k)) k++;
            fail[i] = k;
        }
        k = 0;
        for (int i = 0; i < haystack.length(); i++) {
            char ch = haystack.charAt(i);
            while (k > 0 && ch != needle.charAt(k)) k = fail[k - 1];
            if (ch == needle.charAt(k)) k++;
            if (k == m) return i - m + 1;
        }
        return -1;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(solve(f[0], f[1])).append('\n');
        }
        System.out.print(out);
    }
}
